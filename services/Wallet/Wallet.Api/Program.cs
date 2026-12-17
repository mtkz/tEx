using Microsoft.EntityFrameworkCore;
using Tex.Framework;
using Tex.Wallet.Application;
using Tex.Wallet.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

builder.Services.AddDbContext<WalletDbContext>(options => options.UseNpgsql(DatabaseConfig.Read(config)));
builder.Services.AddScoped<IWalletDbContext>(provider => provider.GetRequiredService<WalletDbContext>());
builder.Services.AddScoped<WalletService>();
builder.Services.AddTexAuth(config);
builder.Services.AddSingleton(InternalOptions.Load(config));
builder.Services.AddTexSwagger("tEx Wallet API", "Balances, ledger and internal reserve/release/settlement calls.");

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
    catch (WalletException ex)
    {
        context.Response.StatusCode = ex.Status;
        await context.Response.WriteAsJsonAsync(new ApiError(ex.Code, ex.Message));
    }
});

await MigrateAsync(app);

app.MapGet("/healthz", async (WalletDbContext db, CancellationToken ct) =>
{
    var ok = await db.Database.CanConnectAsync(ct);
    return ok
        ? Results.Ok(new { status = "ok", service = "wallet-ledger" })
        : Results.Json(new { status = "degraded", service = "wallet-ledger" }, statusCode: 503);
});

var wallet = app.MapGroup("/api/v1/wallet").RequireAuthorization();

wallet.MapGet("/balances", async (HttpContext http, WalletService service, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    return Results.Ok(await service.GetBalancesAsync(id.Value, ct));
});

wallet.MapGet("/balances/{asset}", async (string asset, HttpContext http, WalletService service, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    return Results.Ok(await service.GetBalanceAsync(id.Value, asset, ct));
});

wallet.MapGet("/ledger", async (HttpContext http, WalletService service, CancellationToken ct) =>
{
    var id = http.User.GetUserId();
    if (id is null) return ApiResults.Unauthorized();
    var (page, pageSize, skip) = Paging.Read(http.Request);
    var asset = http.Request.Query["asset"].ToString();
    var (items, total) = await service.GetLedgerAsync(id.Value, string.IsNullOrWhiteSpace(asset) ? null : asset, skip, pageSize, ct);
    return Results.Ok(Paging.Build(items, page, pageSize, total));
});

// --- Internal API: only the trading service calls these ---
var internalApi = app.MapGroup("/internal");
var internalOptions = app.Services.GetRequiredService<InternalOptions>();

internalApi.MapPost("/orders/{orderId:guid}/reserve", async (Guid orderId, ReserveRequest request, HttpRequest http, WalletService service, CancellationToken ct) =>
{
    var guard = InternalAuth.Guard(http, internalOptions);
    if (guard is not null) return guard;
    if (!Money.TryParseStrict(request.Amount, out var amount)) return ApiResults.BadRequest("invalid_amount", "Amount must be a positive decimal string");
    if (!Money.HasAtMostDecimals(amount, 18)) return ApiResults.BadRequest("invalid_amount", "Amount has too many decimals");
    return Results.Ok(await service.ReserveAsync(orderId, request.UserId, request.Asset ?? "", amount, ct));
});

internalApi.MapPost("/orders/{orderId:guid}/release", async (Guid orderId, HttpRequest http, WalletService service, CancellationToken ct) =>
{
    var guard = InternalAuth.Guard(http, internalOptions);
    if (guard is not null) return guard;
    var reservation = await service.ReleaseAsync(orderId, ct);
    return reservation is null ? ApiResults.NotFound("This order has no reservation") : Results.Ok(reservation);
});

internalApi.MapPost("/executions", async (ExecutionRequest request, HttpRequest http, WalletService service, CancellationToken ct) =>
{
    var guard = InternalAuth.Guard(http, internalOptions);
    if (guard is not null) return guard;
    if (!Money.TryParseStrict(request.Price, out var price)) return ApiResults.BadRequest("invalid_price", "Price must be a positive decimal string");
    if (!Money.TryParseStrict(request.Quantity, out var quantity)) return ApiResults.BadRequest("invalid_quantity", "Quantity must be a positive decimal string");
    var result = await service.ExecuteAsync(request.ExecutionId, request.BuyOrderId, request.SellOrderId,
        request.BuyerUserId, request.SellerUserId, request.Symbol ?? "", request.BaseAsset ?? "", request.QuoteAsset ?? "",
        price, quantity, ct);
    return Results.Ok(result);
});

internalApi.MapPost("/users/{userId:guid}/demo", async (Guid userId, HttpRequest http, WalletService service, CancellationToken ct) =>
{
    var guard = InternalAuth.Guard(http, internalOptions);
    if (guard is not null) return guard;
    await service.EnsureDemoAsync(userId, ct);
    return Results.NoContent();
});

app.Run();

static async Task MigrateAsync(WebApplication app)
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<WalletDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    for (var attempt = 1; ; attempt++)
    {
        try
        {
            await db.Database.MigrateAsync();
            logger.LogInformation("wallet database is up to date");
            return;
        }
        catch (Exception ex) when (attempt < 30)
        {
            logger.LogWarning("database not ready (attempt {Attempt}): {Message}", attempt, ex.Message);
            await Task.Delay(TimeSpan.FromSeconds(2));
        }
    }
}

public sealed record ReserveRequest(Guid UserId, string? Asset, string? Amount);
public sealed record ExecutionRequest(
    Guid ExecutionId, Guid BuyOrderId, Guid SellOrderId, Guid BuyerUserId, Guid SellerUserId,
    string? Symbol, string? BaseAsset, string? QuoteAsset, string? Price, string? Quantity);
public partial class Program;
