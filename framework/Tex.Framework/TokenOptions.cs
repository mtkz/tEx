using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;

namespace Tex.Framework;

/// <summary>JWT settings shared by every Tex service.</summary>
public sealed class TokenSettings
{
    public const string DevelopmentKey = "tex-development-only-jwt-key-change-in-production-0123456789";

    public string Key { get; init; } = DevelopmentKey;
    public string Issuer { get; init; } = "tex";
    public string Audience { get; init; } = "tex-client";
    public int AccessMinutes { get; init; } = 15;
    public bool UsesDevelopmentKey => Key == DevelopmentKey;

    public static TokenSettings Load(IConfiguration config)
    {
        var key = config["JWT_KEY"];
        if (string.IsNullOrWhiteSpace(key)) key = DevelopmentKey;
        if (key.Length < 32)
        {
            throw new InvalidOperationException("JWT_KEY must contain at least 32 characters");
        }
        var minutes = 15;
        if (!string.IsNullOrWhiteSpace(config["JWT_ACCESS_MINUTES"]) &&
            !int.TryParse(config["JWT_ACCESS_MINUTES"], out minutes))
        {
            throw new InvalidOperationException("JWT_ACCESS_MINUTES must be a number");
        }
        if (minutes < 1 || minutes > 1440)
        {
            throw new InvalidOperationException("JWT_ACCESS_MINUTES must be between 1 and 1440");
        }
        return new TokenSettings
        {
            Key = key,
            Issuer = config["JWT_ISSUER"] ?? "tex",
            Audience = config["JWT_AUDIENCE"] ?? "tex-client",
            AccessMinutes = minutes,
        };
    }

    public SymmetricSecurityKey SecurityKey => new(Encoding.UTF8.GetBytes(Key));

    public TokenValidationParameters ValidationParameters => new()
    {
        ValidateIssuer = true,
        ValidIssuer = Issuer,
        ValidateAudience = true,
        ValidAudience = Audience,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = SecurityKey,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.FromSeconds(30),
        NameClaimType = "email",
        RoleClaimType = "role",
    };
}

/// <summary>Creates signed access tokens.</summary>
public static class TokenFactory
{
    public static (string Token, DateTime ExpiresAt) CreateAccessToken(TokenSettings options, Guid userId, string email)
    {
        var now = DateTime.UtcNow;
        var expires = now.AddMinutes(options.AccessMinutes);
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, userId.ToString()),
            new(JwtRegisteredClaimNames.Email, email),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString("N")),
            new(JwtRegisteredClaimNames.Iat, new DateTimeOffset(now).ToUnixTimeSeconds().ToString(), ClaimValueTypes.Integer64),
        };
        var token = new JwtSecurityToken(
            issuer: options.Issuer,
            audience: options.Audience,
            claims: claims,
            notBefore: now.AddSeconds(-5),
            expires: expires,
            signingCredentials: new SigningCredentials(options.SecurityKey, SecurityAlgorithms.HmacSha256));
        return (new JwtSecurityTokenHandler().WriteToken(token), expires);
    }
}

public static class AuthSetup
{
    /// <summary>Adds JWT bearer validation for the shared Tex issuer.</summary>
    public static IServiceCollection AddTexAuth(this IServiceCollection services, IConfiguration config)
    {
        var options = TokenSettings.Load(config);
        services.AddSingleton(options);
        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(o =>
            {
                o.MapInboundClaims = false;
                o.TokenValidationParameters = options.ValidationParameters;
            });
        services.AddAuthorization();
        return services;
    }

    /// <summary>Returns the authenticated user id, or null when the claim is missing.</summary>
    public static Guid? GetUserId(this ClaimsPrincipal principal)
    {
        var raw = principal.FindFirstValue(JwtRegisteredClaimNames.Sub)
                  ?? principal.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(raw, out var id) ? id : null;
    }

    public static string? GetEmail(this ClaimsPrincipal principal) =>
        principal.FindFirstValue(JwtRegisteredClaimNames.Email) ?? principal.FindFirstValue(ClaimTypes.Email);
}
