using Microsoft.EntityFrameworkCore;
using Tex.Framework;
using Tex.User.Application;
using Tex.User.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

builder.Services.AddDbContext<UserDbContext>(options => options.UseNpgsql(DatabaseConfig.Read(config)));
builder.Services.AddScoped<IUserDbContext>(provider => provider.GetRequiredService<UserDbContext>());
builder.Services.AddScoped<UserProfileService>();
builder.Services.AddTexAuth(config);
builder.Services.AddTexSwagger("tEx User API", "User profile and settings.");

var origins = (config["CORS_ORIGINS"] ?? "http://localhost:5173,http://127.0.0.1:5173")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
builder.Services.AddCors(options => options.AddPolicy("web", policy =>
    policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

var app = builder.Build();
app.UseTexSwagger();
app.UseCors("web");

app.Use(async (context, next) =>
{
    try
    {
        await next();
    }
    catch (UserException ex)
    {
        context.Response.StatusCode = ex.Status;
        await context.Response.WriteAsJsonAsync(new ApiError(ex.Code, ex.Message, ex.Fields));
    }
});

await MigrateAsync(app);

app.MapGet("/healthz", async (UserDbContext db, CancellationToken ct) =>
{
    var ok = await db.Database.CanConnectAsync(ct);
    return ok
        ? Results.Ok(new { status = "ok", service = "user" })
        : Results.Json(new { status = "degraded", service = "user" }, statusCode: 503);
});

var users = app.MapGroup("/api/v1/users").RequireAuthorization();

users.MapGet("/me", async (HttpContext http, UserProfileService service, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    return Results.Ok(await service.GetProfileAsync(id.Value, http.User.GetEmail() ?? "", ct));
});

users.MapPut("/me", async (UpdateProfileRequest request, HttpContext http, UserProfileService service, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    return Results.Ok(await service.UpdateProfileAsync(id.Value, http.User.GetEmail() ?? "", request, ct));
});

users.MapGet("/me/settings", async (HttpContext http, UserProfileService service, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    return Results.Ok(await service.GetSettingsAsync(id.Value, http.User.GetEmail() ?? "", ct));
});

users.MapPut("/me/settings", async (UpdateSettingsRequest request, HttpContext http, UserProfileService service, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    return Results.Ok(await service.UpdateSettingsAsync(id.Value, http.User.GetEmail() ?? "", request, ct));
});

app.Run();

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

public partial class Program;
