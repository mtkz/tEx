using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Tex.User.Domain;

namespace Tex.User.Application;

/// <summary>Profile and settings use cases. Identity stays in the identity service.</summary>
public sealed class UserProfileService(IUserDbContext db, ILogger<UserProfileService> logger)
{
    public async Task<object> GetProfileAsync(Guid userId, string email, CancellationToken ct)
    {
        var profile = await EnsureProfileAsync(userId, email, ct);
        return ToProfileView(profile);
    }

    public async Task<object> UpdateProfileAsync(Guid userId, string email, UpdateProfileRequest request, CancellationToken ct)
    {
        var profile = await EnsureProfileAsync(userId, email, ct);

        var displayName = request.DisplayName?.Trim();
        if (displayName is not null && (displayName.Length < 2 || displayName.Length > 40))
        {
            throw Validation("Display name must have 2 to 40 characters",
                new Dictionary<string, string[]> { ["displayName"] = ["Display name must have 2 to 40 characters"] });
        }
        var country = request.Country?.Trim().ToUpperInvariant();
        if (!string.IsNullOrEmpty(country) && (country.Length != 2 || !country.All(char.IsLetter)))
        {
            throw Validation("Country must be a two letter code",
                new Dictionary<string, string[]> { ["country"] = ["Country must be a two letter code"] });
        }

        if (displayName is not null) profile.DisplayName = displayName;
        if (country is not null) profile.Country = string.IsNullOrEmpty(country) ? null : country;
        profile.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);
        return ToProfileView(profile);
    }

    public async Task<object> GetSettingsAsync(Guid userId, string email, CancellationToken ct)
    {
        await EnsureProfileAsync(userId, email, ct);
        var settings = await db.Settings.AsNoTracking().SingleOrDefaultAsync(s => s.UserId == userId, ct);
        if (settings is null) throw new UserException(404, "not_found", "Settings do not exist");
        return ToSettingsView(settings);
    }

    public async Task<object> UpdateSettingsAsync(Guid userId, string email, UpdateSettingsRequest request, CancellationToken ct)
    {
        await EnsureProfileAsync(userId, email, ct);
        var settings = await db.Settings.SingleOrDefaultAsync(s => s.UserId == userId, ct);
        if (settings is null) throw new UserException(404, "not_found", "Settings do not exist");

        var language = string.IsNullOrWhiteSpace(request.Language) ? "en" : request.Language.Trim().ToLowerInvariant();
        var theme = string.IsNullOrWhiteSpace(request.Theme) ? "dark" : request.Theme.Trim().ToLowerInvariant();
        var timeZone = string.IsNullOrWhiteSpace(request.TimeZone) ? "UTC" : request.TimeZone.Trim();
        var fields = new Dictionary<string, string[]>();
        if (language is not ("en" or "fa")) fields["language"] = ["Language must be en or fa"];
        if (theme is not ("dark" or "light")) fields["theme"] = ["Theme must be dark or light"];
        if (timeZone.Length > 64) fields["timeZone"] = ["Time zone is too long"];
        if (fields.Count > 0) throw Validation("Settings are not valid", fields);

        settings.Language = language;
        settings.Theme = theme;
        settings.TimeZone = timeZone;
        settings.NotificationsEnabled = request.NotificationsEnabled ?? settings.NotificationsEnabled;
        settings.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);
        return ToSettingsView(settings);
    }

    /// <summary>Creates the profile on first use; a concurrent create reloads the winner.</summary>
    private async Task<Profile> EnsureProfileAsync(Guid userId, string email, CancellationToken ct)
    {
        var profile = await db.Profiles.SingleOrDefaultAsync(p => p.UserId == userId, ct);
        if (profile is not null) return profile;

        var now = DateTimeOffset.UtcNow;
        var localPart = email.Contains('@') ? email[..email.IndexOf('@')] : email;
        profile = new Profile
        {
            UserId = userId,
            Email = email,
            DisplayName = string.IsNullOrWhiteSpace(localPart) ? "Trader" : localPart[..Math.Min(localPart.Length, 40)],
            CreatedAt = now,
            UpdatedAt = now,
        };
        db.Profiles.Add(profile);
        db.Settings.Add(new UserSettings { UserId = userId, UpdatedAt = now });
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            db.ChangeTracker.Clear();
            profile = await db.Profiles.SingleAsync(p => p.UserId == userId, ct);
            logger.LogInformation("profile already existed user={UserId}", userId);
        }
        return profile;
    }

    private static UserException Validation(string message, IDictionary<string, string[]> fields) =>
        new(400, "validation_failed", message, fields);

    private static object ToProfileView(Profile profile) => new
    {
        id = profile.UserId,
        email = profile.Email,
        displayName = profile.DisplayName,
        country = profile.Country,
        status = profile.Status,
        createdAt = profile.CreatedAt,
        updatedAt = profile.UpdatedAt,
    };

    private static object ToSettingsView(UserSettings settings) => new
    {
        language = settings.Language,
        theme = settings.Theme,
        timeZone = settings.TimeZone,
        notificationsEnabled = settings.NotificationsEnabled,
        updatedAt = settings.UpdatedAt,
    };
}
