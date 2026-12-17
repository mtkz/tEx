using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Tex.Identity.Application;
using Tex.Identity.Domain;
using Tex.Identity.Infrastructure;
using Tex.Framework;

const string RefreshCookieName = "tex_refresh";

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

builder.Services.AddDbContext<IdentityDbContext>(options => options.UseNpgsql(DatabaseConfig.Read(config)));
builder.Services.AddScoped<IIdentityDbContext>(provider => provider.GetRequiredService<IdentityDbContext>());
builder.Services.AddScoped<AuthService>();
builder.Services.AddSingleton<IPasswordHasher<UserAccount>, PasswordHasher<UserAccount>>();
builder.Services.AddTexAuth(config);
builder.Services.AddSingleton(InternalOptions.Load(config));
builder.Services.AddTexSwagger("tEx Identity API", "Registration, login, refresh rotation and the current user.");

var origins = (config["CORS_ORIGINS"] ?? "http://localhost:5173,http://127.0.0.1:5173")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
builder.Services.AddCors(options => options.AddPolicy("web", policy =>
    policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("auth", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 60,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                AutoReplenishment = true,
            }));
});

var app = builder.Build();
app.UseTexSwagger();
app.UseCors("web");
app.UseRateLimiter();

// Credentialed auth calls must come from a known origin (CSRF defence in depth;
// the refresh cookie is also SameSite=Lax and HttpOnly).
var allowedOrigins = new HashSet<string>(origins, StringComparer.OrdinalIgnoreCase);
app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments("/api/v1/auth") &&
        context.Request.Headers.Origin.Count > 0 &&
        !allowedOrigins.Contains(context.Request.Headers.Origin.ToString()))
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        await context.Response.WriteAsJsonAsync(new ApiError("forbidden_origin", "This origin is not allowed"));
        return;
    }
    await next();
});

await MigrateAsync(app);

app.MapGet("/healthz", async (IdentityDbContext db, CancellationToken ct) =>
{
    var ok = await db.Database.CanConnectAsync(ct);
    return ok
        ? Results.Ok(new { status = "ok", service = "identity" })
        : Results.Json(new { status = "degraded", service = "identity" }, statusCode: 503);
});

var auth = app.MapGroup("/api/v1/auth").RequireRateLimiting("auth");

auth.MapPost("/register", async (RegisterRequest request, HttpContext http, AuthService service, TokenSettings tokens, InternalOptions internalOptions, CancellationToken ct) =>
{
    if (request.Password != request.ConfirmPassword)
    {
        return ApiResults.Validation("Passwords do not match",
            new Dictionary<string, string[]> { ["confirmPassword"] = ["Passwords do not match"] });
    }
    var (user, error) = await service.RegisterAsync(request.Email, request.Password, http.Request.Headers.UserAgent.ToString(), http.Connection.RemoteIpAddress?.ToString(), ct);
    if (user is null) return ApiResults.BadRequest("registration_failed", error ?? "Registration failed");

    var account = await FindAsync(http.RequestServices, user.Id, ct);

    // Seed development test balances outside of any GET, so reads stay read-only.
    try
    {
        var walletUrl = (config["WALLET_URL"] ?? "http://127.0.0.1:8083").TrimEnd('/');
        using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(5) };
        client.DefaultRequestHeaders.Add(InternalAuth.HeaderName, internalOptions.Token);
        await client.PostAsync($"{walletUrl}/internal/users/{user.Id}/demo", null, ct);
    }
    catch (Exception ex)
    {
        var logger = http.RequestServices.GetRequiredService<ILogger<Program>>();
        logger.LogWarning("could not seed demo balances for {UserId}: {Message}", user.Id, ex.Message);
    }

    var session = await service.IssueSessionAsync(account!, http.Request.Headers.UserAgent.ToString(), http.Connection.RemoteIpAddress?.ToString(), ct);
    if (session.Session is null) return ApiResults.Error(500, "session_failed", session.Error ?? "Could not create a session");
    SetRefreshCookie(http, config, session.Cookie!);
    return Results.Json(session.Session, statusCode: StatusCodes.Status201Created);
});

auth.MapPost("/login", async (LoginRequest request, HttpContext http, AuthService service, CancellationToken ct) =>
{
    var (user, error) = await service.VerifyAsync(request.Email, request.Password, ct);
    if (user is null) return ApiResults.Unauthorized(error ?? "Email or password is not correct");
    var account = await FindAsync(http.RequestServices, user.Id, ct);
    var session = await service.IssueSessionAsync(account!, http.Request.Headers.UserAgent.ToString(), http.Connection.RemoteIpAddress?.ToString(), ct);
    if (session.Session is null) return ApiResults.Error(500, "session_failed", session.Error ?? "Could not create a session");
    SetRefreshCookie(http, config, session.Cookie!);
    return Results.Ok(session.Session);
});

auth.MapPost("/refresh", async (HttpContext http, AuthService service, CancellationToken ct) =>
{
    var raw = http.Request.Cookies[RefreshCookieName];
    var session = await service.RefreshAsync(raw, http.Request.Headers.UserAgent.ToString(), http.Connection.RemoteIpAddress?.ToString(), ct);
    if (session.Session is null || session.Cookie is null)
    {
        DeleteRefreshCookie(http, config);
        return ApiResults.Unauthorized(session.Error ?? "Refresh token is not valid");
    }
    SetRefreshCookie(http, config, session.Cookie);
    return Results.Ok(session.Session);
});

auth.MapPost("/logout", async (HttpContext http, AuthService service, CancellationToken ct) =>
{
    await service.LogoutAsync(http.Request.Cookies[RefreshCookieName], ct);
    DeleteRefreshCookie(http, config);
    return Results.NoContent();
});

auth.MapGet("/me", async (HttpContext http, IdentityDbContext db, CancellationToken ct) =>
{
    if (http.User.Identity?.IsAuthenticated != true) return ApiResults.Unauthorized();
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    var user = await db.Users.AsNoTracking().SingleOrDefaultAsync(u => u.Id == id, ct);
    if (user is null) return ApiResults.NotFound("User does not exist");
    return Results.Ok(new UserView(user.Id, user.Email, user.Status, user.CreatedAt));
}).RequireAuthorization();

app.Run();

static async Task<UserAccount?> FindAsync(IServiceProvider services, Guid id, CancellationToken ct)
{
    // Detach the tracked entity from the registration path, then reload by key.
    var db = services.GetRequiredService<IdentityDbContext>();
    db.ChangeTracker.Clear();
    return await db.Users.SingleOrDefaultAsync(u => u.Id == id, ct);
}

static void SetRefreshCookie(HttpContext http, IConfiguration config, RefreshCookie cookie)
{
    http.Response.Cookies.Append(RefreshCookieName, cookie.RawToken, CookieOptions(config, cookie.ExpiresAt));
}

static void DeleteRefreshCookie(HttpContext http, IConfiguration config)
{
    http.Response.Cookies.Delete(RefreshCookieName, CookieOptions(config, null));
}

static CookieOptions CookieOptions(IConfiguration config, DateTimeOffset? expires) => new()
{
    HttpOnly = true,
    Secure = config.GetValue("COOKIE_SECURE", false),
    SameSite = SameSiteMode.Lax,
    Path = "/api/v1/auth",
    IsEssential = true,
    Expires = expires,
};

static async Task MigrateAsync(WebApplication app)
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<IdentityDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    for (var attempt = 1; ; attempt++)
    {
        try
        {
            await db.Database.MigrateAsync();
            logger.LogInformation("identity database is up to date");
            return;
        }
        catch (Exception ex) when (attempt < 30)
        {
            logger.LogWarning("database not ready (attempt {Attempt}): {Message}", attempt, ex.Message);
            await Task.Delay(TimeSpan.FromSeconds(2));
        }
    }
}

public sealed record RegisterRequest(string? Email, string? Password, string? ConfirmPassword);
public sealed record LoginRequest(string? Email, string? Password);

public partial class Program;
