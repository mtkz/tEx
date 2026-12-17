using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Tex.Identity.Domain;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Tex.Framework;

namespace Tex.Identity.Application;

public sealed record UserView(Guid Id, string Email, string Status, DateTimeOffset CreatedAt);

public sealed record SessionView(string AccessToken, DateTimeOffset ExpiresAt, int ExpiresInSeconds, UserView User);

public sealed record RefreshCookie(string RawToken, DateTimeOffset ExpiresAt);

public sealed record SessionResult(SessionView? Session, RefreshCookie? Cookie, string? Error);

public sealed class AuthService(
    IIdentityDbContext db,
    IPasswordHasher<UserAccount> hasher,
    TokenSettings tokens,
    IConfiguration config,
    ILogger<AuthService> logger)
{
    private int RefreshDays
    {
        get
        {
            var raw = config["REFRESH_TOKEN_DAYS"];
            return int.TryParse(raw, out var days) && days is >= 1 and <= 90 ? days : 7;
        }
    }

    public async Task<(UserView? User, string? Error)> RegisterAsync(string? email, string? password, string? userAgent, string? ip, CancellationToken ct)
    {
        if (!PasswordPolicy.IsValidEmail(email))
        {
            return (null, "Enter a valid email address");
        }
        var passwordError = PasswordPolicy.Check(password);
        if (passwordError is not null) return (null, passwordError);

        var normalized = email!.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(u => u.NormalizedEmail == normalized, ct))
        {
            return (null, "An account with this email already exists");
        }

        var now = DateTimeOffset.UtcNow;
        var user = new UserAccount
        {
            Id = Guid.NewGuid(),
            Email = email.Trim(),
            NormalizedEmail = normalized,
            Status = "active",
            CreatedAt = now,
            UpdatedAt = now,
        };
        user.PasswordHash = hasher.HashPassword(user, password!);
        db.Users.Add(user);
        await db.SaveChangesAsync(ct);

        logger.LogInformation("user registered id={UserId}", user.Id);
        return (ToView(user), null);
    }

    public async Task<(UserView? User, string? Error)> VerifyAsync(string? email, string? password, CancellationToken ct)
    {
        var normalized = email?.Trim().ToLowerInvariant() ?? "";
        var user = await db.Users.SingleOrDefaultAsync(u => u.NormalizedEmail == normalized, ct);
        // Use a constant path for unknown users so timing does not reveal accounts.
        var hash = user?.PasswordHash ?? "AQAAAAIAAYagAAAAEOh0b2dvZW5lcmF0ZWRoYXNoZm9yaHRpbWluZ2F0dGFjaw==";
        var result = hasher.VerifyHashedPassword(user ?? new UserAccount(), hash, password ?? "");
        if (user is null || result == PasswordVerificationResult.Failed)
        {
            return (null, "Email or password is not correct");
        }
        if (user.Status != "active") return (null, "This account is not active");
        return (ToView(user), null);
    }

    /// <summary>Creates a refresh token in a new family and an access token.</summary>
    public async Task<SessionResult> IssueSessionAsync(UserAccount user, string? userAgent, string? ip, CancellationToken ct)
    {
        var raw = GenerateToken();
        var now = DateTimeOffset.UtcNow;
        var token = new RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = Hash(raw),
            FamilyId = Guid.NewGuid().ToString("N"),
            CreatedAt = now,
            ExpiresAt = now.AddDays(RefreshDays),
            UserAgent = Trim(userAgent),
            CreatedByIp = Trim(ip),
        };
        db.RefreshTokens.Add(token);
        await db.SaveChangesAsync(ct);
        return BuildSession(user, raw, token.ExpiresAt);
    }

    /// <summary>Rotates a refresh token. A reused revoked token revokes the family.</summary>
    public async Task<SessionResult> RefreshAsync(string? rawToken, string? userAgent, string? ip, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(rawToken)) return new SessionResult(null, null, "Refresh token is missing");
        var hash = Hash(rawToken);
        var token = await db.RefreshTokens.Include(t => t.User).SingleOrDefaultAsync(t => t.TokenHash == hash, ct);
        if (token is null) return new SessionResult(null, null, "Refresh token is not valid");
        if (token.RevokedAt is not null)
        {
            // Reuse of a rotated token: drop every active token of this family.
            await RevokeFamilyAsync(token.FamilyId, ct);
            logger.LogWarning("refresh token reuse detected family={FamilyId}", token.FamilyId);
            return new SessionResult(null, null, "Refresh token was already used. Sign in again");
        }
        if (token.ExpiresAt <= DateTimeOffset.UtcNow)
        {
            return new SessionResult(null, null, "Refresh token has expired");
        }
        if (token.User is null || token.User.Status != "active")
        {
            return new SessionResult(null, null, "This account is not active");
        }

        var now = DateTimeOffset.UtcNow;
        var nextRaw = GenerateToken();
        var next = new RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = token.UserId,
            TokenHash = Hash(nextRaw),
            FamilyId = token.FamilyId,
            CreatedAt = now,
            ExpiresAt = now.AddDays(RefreshDays),
            UserAgent = Trim(userAgent) ?? token.UserAgent,
            CreatedByIp = Trim(ip),
        };
        token.RevokedAt = now;
        token.ReplacedByHash = next.TokenHash;
        db.RefreshTokens.Add(next);
        await db.SaveChangesAsync(ct);
        return BuildSession(token.User, nextRaw, next.ExpiresAt);
    }

    public async Task LogoutAsync(string? rawToken, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(rawToken)) return;
        var hash = Hash(rawToken);
        var token = await db.RefreshTokens.SingleOrDefaultAsync(t => t.TokenHash == hash, ct);
        if (token is null || token.RevokedAt is not null) return;
        token.RevokedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    private async Task RevokeFamilyAsync(string familyId, CancellationToken ct)
    {
        await db.RefreshTokens
            .Where(t => t.FamilyId == familyId && t.RevokedAt == null)
            .ExecuteUpdateAsync(setter => setter.SetProperty(t => t.RevokedAt, DateTimeOffset.UtcNow), ct);
    }

    private SessionResult BuildSession(UserAccount user, string raw, DateTimeOffset refreshExpires)
    {
        var (access, expiresAt) = TokenFactory.CreateAccessToken(tokens, user.Id, user.Email);
        return new SessionResult(
            new SessionView(access, expiresAt, (int)Math.Max(0, (expiresAt - DateTimeOffset.UtcNow).TotalSeconds), ToView(user)),
            new RefreshCookie(raw, refreshExpires),
            null);
    }

    public static string Hash(string raw) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(raw))).ToLowerInvariant();

    private static string GenerateToken() =>
        Convert.ToBase64String(RandomNumberGenerator.GetBytes(48)).TrimEnd('=').Replace('+', '-').Replace('/', '_');

    private static string? Trim(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Length > 400 ? value[..400] : value;

    private static UserView ToView(UserAccount user) => new(user.Id, user.Email, user.Status, user.CreatedAt);
}
