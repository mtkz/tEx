using Microsoft.EntityFrameworkCore;
using Tex.Framework;
using Tex.Trading.Application;
using Tex.Trading.Domain;
using Tex.Trading.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

builder.Services.AddDbContext<TradingDbContext>(options => options.UseNpgsql(DatabaseConfig.Read(config)));
builder.Services.AddScoped<ITradingDbContext>(provider => provider.GetRequiredService<TradingDbContext>());
builder.Services.AddTexAuth(config);

var internalOptions = InternalOptions.Load(config);
builder.Services.AddSingleton(internalOptions);

builder.Services.AddHttpClient<IMatchingEngineClient, MatchingEngineClient>(http =>
{
    http.BaseAddress = new Uri(config["MATCHING_ENGINE_URL"] ?? "http://127.0.0.1:8091");
    http.Timeout = TimeSpan.FromSeconds(5);
    http.DefaultRequestHeaders.Add(InternalAuth.HeaderName, internalOptions.Token);
});
builder.Services.AddHttpClient<IWalletClient, WalletClient>(http =>
{
    http.BaseAddress = new Uri(config["WALLET_URL"] ?? "http://127.0.0.1:8083");
    http.Timeout = TimeSpan.FromSeconds(5);
    http.DefaultRequestHeaders.Add(InternalAuth.HeaderName, internalOptions.Token);
});
builder.Services.AddHttpClient<IMarketDataClient, MarketDataClient>(http =>
{
    http.BaseAddress = new Uri(config["MARKET_DATA_URL"] ?? "http://127.0.0.1:8090");
    http.Timeout = TimeSpan.FromSeconds(3);
});

builder.Services.AddSingleton<AccountHub>();
builder.Services.AddSingleton<IAccountNotifier>(provider => provider.GetRequiredService<AccountHub>());
builder.Services.AddScoped<OrderService>();
builder.Services.AddScoped<OrderProcessor>();
builder.Services.AddHostedService<OutboxWorker>();
builder.Services.AddHostedService<SettlementWorker>();
builder.Services.AddTexSwagger("tEx Trading API", "Markets, order book, orders and executions.");

var origins = (config["CORS_ORIGINS"] ?? "http://localhost:5173,http://127.0.0.1:5173")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
builder.Services.AddCors(options => options.AddPolicy("web", policy =>
    policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

var app = builder.Build();
app.UseTexSwagger();
app.UseCors("web");
app.UseWebSockets(new WebSocketOptions { KeepAliveInterval = TimeSpan.FromSeconds(25) });
// The account socket authenticates with its first frame, so it runs before
// endpoint authorization and never appears as a REST endpoint.
app.Use(async (context, next) =>
{
    if (context.Request.Path.Equals("/ws/account", StringComparison.OrdinalIgnoreCase))
    {
        await context.RequestServices.GetRequiredService<AccountHub>().HandleAsync(context);
        return;
    }
    await next(context);
});

await MigrateAsync(app);

app.MapGet("/healthz", async (TradingDbContext db, AccountHub hub, CancellationToken ct) =>
{
    var ok = await db.Database.CanConnectAsync(ct);
    return ok
        ? Results.Ok(new { status = "ok", service = "trading-order", account_sockets = hub.ConnectionCount })
        : Results.Json(new { status = "degraded", service = "trading-order" }, statusCode: 503);
});

app.MapGet("/api/v1/markets", async (OrderService service, CancellationToken ct) => Results.Ok(await service.MarketsAsync(ct)));

app.MapGet("/api/v1/orderbook/{symbol}", async (string symbol, HttpRequest request, IMatchingEngineClient engine, CancellationToken ct) =>
{
    var depth = int.TryParse(request.Query["depth"], out var parsed) ? Math.Clamp(parsed, 1, 100) : 20;
    try
    {
        var book = await engine.BookAsync(symbol.Trim().ToUpperInvariant(), depth, ct);
        return Results.Ok(new
        {
            symbol = book.Symbol,
            source = "tEx internal",
            sequence = book.Sequence,
            bids = book.Bids,
            asks = book.Asks,
            updatedAt = DateTimeOffset.UtcNow,
        });
    }
    catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
    {
        return ApiResults.Error(503, "engine_unavailable", "The matching engine is not reachable");
    }
});

var orders = app.MapGroup("/api/v1/orders").RequireAuthorization();

orders.MapPost("/", async (PlaceOrderRequest request, HttpContext http, OrderService service, CancellationToken ct) =>
{
    var userId = http.User.GetUserId();
    if (userId is null) return ApiResults.Unauthorized();
    var outcome = await service.PlaceAsync(userId.Value, request, ct);
    if (outcome.Error is not null) return ApiResults.Error(outcome.Status, outcome.Error.Code, outcome.Error.Message);
    var body = Views.Order(outcome.Order!);
    return Results.Json(body, statusCode: outcome.Order!.Status == OrderStatus.Pending ? 202 : 201);
});

orders.MapGet("/open", async (HttpContext http, OrderService service, CancellationToken ct) =>
{
    var userId = http.User.GetUserId();
    if (userId is null) return ApiResults.Unauthorized();
    var (page, pageSize, skip) = Paging.Read(http.Request);
    var (items, total) = await service.ListAsync(userId.Value, true, http.Request.Query["symbol"], null, skip, pageSize, ct);
    return Results.Ok(Paging.Build(items.Select(Views.Order).ToList(), page, pageSize, total));
});

orders.MapGet("/history", async (HttpContext http, OrderService service, CancellationToken ct) =>
{
    var userId = http.User.GetUserId();
    if (userId is null) return ApiResults.Unauthorized();
    var (page, pageSize, skip) = Paging.Read(http.Request);
    var (items, total) = await service.ListAsync(userId.Value, false, http.Request.Query["symbol"], http.Request.Query["status"], skip, pageSize, ct);
    return Results.Ok(Paging.Build(items.Select(Views.Order).ToList(), page, pageSize, total));
});

orders.MapGet("/{id:guid}", async (Guid id, HttpContext http, OrderService service, CancellationToken ct) =>
{
    var userId = http.User.GetUserId();
    if (userId is null) return ApiResults.Unauthorized();
    var order = await service.GetAsync(userId.Value, id, ct);
    return order is null ? ApiResults.NotFound("Order not found") : Results.Ok(Views.Order(order));
});

orders.MapDelete("/{id:guid}", async (Guid id, HttpContext http, OrderService service, CancellationToken ct) =>
{
    var userId = http.User.GetUserId();
    if (userId is null) return ApiResults.Unauthorized();
    var outcome = await service.CancelAsync(userId.Value, id, ct);
    if (outcome.Error is not null) return ApiResults.Error(outcome.Status, outcome.Error.Code, outcome.Error.Message);
    return Results.Ok(Views.Order(outcome.Order!));
});

app.MapGet("/api/v1/trades/my", async (HttpContext http, OrderService service, CancellationToken ct) =>
{
    var userId = http.User.GetUserId();
    if (userId is null) return ApiResults.Unauthorized();
    var (page, pageSize, skip) = Paging.Read(http.Request);
    var (items, total) = await service.TradesAsync(userId.Value, http.Request.Query["symbol"], skip, pageSize, ct);
    return Results.Ok(Paging.Build(items.Select(item => Views.Trade(item, userId.Value)).ToList(), page, pageSize, total));
}).RequireAuthorization();

app.Run();

static async Task MigrateAsync(WebApplication app)
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<TradingDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    for (var attempt = 1; ; attempt++)
    {
        try
        {
            await db.Database.MigrateAsync();
            logger.LogInformation("trading database is up to date");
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
