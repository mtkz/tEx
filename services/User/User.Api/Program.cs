using Microsoft.EntityFrameworkCore;
using Tex.Shared;
using Tex.User.Data;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

builder.Services.AddDbContext<UserDbContext>(options => options.UseNpgsql(DatabaseConfig.Read(config)));
builder.Services.AddTexAuth(config);
builder.Services.AddOpenApi();

var origins = (config["CORS_ORIGINS"] ?? "http://localhost:5173,http://127.0.0.1:5173")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
builder.Services.AddCors(options => options.AddPolicy("web", policy =>
    policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

var app = builder.Build();
app.UseCors("web");
await MigrateAsync(app);

app.MapGet("/healthz", async (UserDbContext db, CancellationToken ct) =>
{
    var ok = await db.Database.CanConnectAsync(ct);
    return ok
        ? Results.Ok(new { status = "ok", service = "user" })
        : Results.Json(new { status = "degraded", service = "user" }, statusCode: 503);
});

app.MapOpenApi();

var users = app.MapGroup("/api/v1/users").RequireAuthorization();

users.MapGet("/me", async (HttpContext http, UserDbContext db, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    var profile = await EnsureProfileAsync(db, id.Value, http.User.GetEmail() ?? "", ct);
    return Results.Ok(ToProfileView(profile));
});

users.MapPut("/me", async (UpdateProfileRequest request, HttpContext http, UserDbContext db, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    var profile = await EnsureProfileAsync(db, id.Value, http.User.GetEmail() ?? "", ct);

    var displayName = request.DisplayName?.Trim();
    if (displayName is not null && (displayName.Length < 2 || displayName.Length > 40))
    {
        return ApiResults.Validation("Display name must have 2 to 40 characters",
            new Dictionary<string, string[]> { ["displayName"] = ["Display name must have 2 to 40 characters"] });
    }
    var country = request.Country?.Trim().ToUpperInvariant();
    if (!string.IsNullOrEmpty(country) && (country.Length != 2 || !country.All(char.IsLetter)))
    {
        return ApiResults.Validation("Country must be a two letter code",
            new Dictionary<string, string[]> { ["country"] = ["Country must be a two letter code"] });
    }

    if (displayName is not null) profile.DisplayName = displayName;
    if (country is not null) profile.Country = string.IsNullOrEmpty(country) ? null : country;
    profile.UpdatedAt = DateTimeOffset.UtcNow;
    await db.SaveChangesAsync(ct);
    return Results.Ok(ToProfileView(profile));
});

users.MapGet("/me/settings", async (HttpContext http, UserDbContext db, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    await EnsureProfileAsync(db, id.Value, http.User.GetEmail() ?? "", ct);
    var settings = await db.Settings.AsNoTracking().SingleOrDefaultAsync(s => s.UserId == id, ct);
    if (settings is null) return ApiResults.NotFound("Settings do not exist");
    return Results.Ok(ToSettingsView(settings));
});

users.MapPut("/me/settings", async (UpdateSettingsRequest request, HttpContext http, UserDbContext db, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    await EnsureProfileAsync(db, id.Value, http.User.GetEmail() ?? "", ct);
    var settings = await db.Settings.SingleOrDefaultAsync(s => s.UserId == id, ct);
    if (settings is null) return ApiResults.NotFound("Settings do not exist");

    var language = string.IsNullOrWhiteSpace(request.Language) ? "en" : request.Language.Trim().ToLowerInvariant();
    var theme = string.IsNullOrWhiteSpace(request.Theme) ? "dark" : request.Theme.Trim().ToLowerInvariant();
    var timeZone = string.IsNullOrWhiteSpace(request.TimeZone) ? "UTC" : request.TimeZone.Trim();
    var fields = new Dictionary<string, string[]>();
    if (language is not ("en" or "fa")) fields["language"] = ["Language must be en or fa"];
    if (theme is not ("dark" or "light")) fields["theme"] = ["Theme must be dark or light"];
    if (timeZone.Length > 64) fields["timeZone"] = ["Time zone is too long"];
    if (fields.Count > 0) return ApiResults.Validation("Settings are not valid", fields);

    settings.Language = language;
    settings.Theme = theme;
    settings.TimeZone = timeZone;
    settings.NotificationsEnabled = request.NotificationsEnabled ?? settings.NotificationsEnabled;
    settings.UpdatedAt = DateTimeOffset.UtcNow;
    await db.SaveChangesAsync(ct);
    return Results.Ok(ToSettingsView(settings));
});

app.Run();

static async Task<Profile> EnsureProfileAsync(UserDbContext db, Guid userId, string email, CancellationToken ct)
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
        // Another request created the same profile; reload it.
        db.ChangeTracker.Clear();
        profile = await db.Profiles.SingleAsync(p => p.UserId == userId, ct);
    }
    return profile;
}

static object ToProfileView(Profile profile) => new
{
    id = profile.UserId,
    email = profile.Email,
    displayName = profile.DisplayName,
    country = profile.Country,
    status = profile.Status,
    createdAt = profile.CreatedAt,
    updatedAt = profile.UpdatedAt,
};

static object ToSettingsView(UserSettings settings) => new
{
    language = settings.Language,
    theme = settings.Theme,
    timeZone = settings.TimeZone,
    notificationsEnabled = settings.NotificationsEnabled,
    updatedAt = settings.UpdatedAt,
};

static async Task MigrateAsync(WebApplication app)
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<UserDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    for (var attempt = 1; ; attempt++)
    {
        try
        {
            await db.Database.MigrateAsync();
            logger.LogInformation("user database is up to date");
            return;
        }
        catch (Exception ex) when (attempt < 30)
        {
            logger.LogWarning("database not ready (attempt {Attempt}): {Message}", attempt, ex.Message);
            await Task.Delay(TimeSpan.FromSeconds(2));
        }
    }
}

public sealed record UpdateProfileRequest(string? DisplayName, string? Country);
public sealed record UpdateSettingsRequest(string? Language, string? Theme, string? TimeZone, bool? NotificationsEnabled);
public partial class Program;
