using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Tex.Shared;

namespace Tex.Trading.Services;

public sealed record EngineFill(
    string Id, string Symbol, string Price, string Quantity,
    string BuyOrderId, string SellOrderId, string BuyerUserId, string SellerUserId,
    long Sequence, string ExecutedAt);

public sealed record EngineOrderState(string OrderId, string Status, string FilledQuantity, string RemainingQuantity);

public sealed record EngineResult(
    string OrderId, string Status, string FilledQuantity, string RemainingQuantity,
    long Sequence, List<EngineFill> Executions, List<EngineOrderState> Orders);

public sealed record EngineCancelResult(string OrderId, string Status, bool Cancelled, string FilledQuantity, string RemainingQuantity, long Sequence);

public sealed record EngineLevel(string Price, string Quantity);
public sealed record EngineBook(string Symbol, long Sequence, List<EngineLevel> Bids, List<EngineLevel> Asks);

/// <summary>The engine refused the command; the order cannot be accepted.</summary>
public sealed class EngineRejectedException(string message) : Exception(message);

public sealed class MatchingEngineClient(HttpClient http)
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public async Task<EngineResult> SubmitAsync(object command, CancellationToken ct)
    {
        using var response = await http.PostAsJsonAsync("/internal/orders", command, Json, ct);
        if (response.StatusCode == HttpStatusCode.UnprocessableEntity)
        {
            throw new EngineRejectedException(await ReadMessageAsync(response, ct));
        }
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<EngineResult>(Json, ct)
               ?? throw new EngineRejectedException("The matching engine returned an empty result");
    }

    public async Task<EngineCancelResult> CancelAsync(Guid orderId, CancellationToken ct)
    {
        using var response = await http.PostAsync($"/internal/orders/{orderId}/cancel", null, ct);
        if (response.StatusCode == HttpStatusCode.NotFound) return new EngineCancelResult(orderId.ToString(), "NOT_FOUND", false, "0", "0", 0);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<EngineCancelResult>(Json, ct)
               ?? throw new EngineRejectedException("The matching engine returned an empty cancel result");
    }

    public async Task<EngineBook> BookAsync(string symbol, int depth, CancellationToken ct)
    {
        using var response = await http.GetAsync($"/internal/orderbook/{Uri.EscapeDataString(symbol)}?depth={depth}", ct);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<EngineBook>(Json, ct)
               ?? new EngineBook(symbol, 0, [], []);
    }

    private static async Task<string> ReadMessageAsync(HttpResponseMessage response, CancellationToken ct)
    {
        try
        {
            using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync(ct));
            if (document.RootElement.TryGetProperty("message", out var message)) return message.GetString() ?? "Order rejected";
        }
        catch (JsonException)
        {
            // Fall through to the generic message.
        }
        return "The matching engine rejected this order";
    }
}

public sealed class WalletRejectedException(int status, string code, string message) : Exception(message)
{
    public int Status { get; } = status;
    public string Code { get; } = code;
}

public sealed class WalletClient(HttpClient http)
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public async Task ReserveAsync(Guid orderId, Guid userId, string asset, decimal amount, CancellationToken ct)
    {
        var response = await http.PostAsJsonAsync($"/internal/orders/{orderId}/reserve",
            new { userId, asset, amount = Money.Format(amount) }, Json, ct);
        await EnsureOkAsync(response, ct);
    }

    public async Task ReleaseAsync(Guid orderId, CancellationToken ct)
    {
        var response = await http.PostAsync($"/internal/orders/{orderId}/release", null, ct);
        if (response.StatusCode == HttpStatusCode.NotFound) return;
        await EnsureOkAsync(response, ct);
    }

    public async Task ExecuteAsync(Guid executionId, Guid buyOrderId, Guid sellOrderId, Guid buyerUserId, Guid sellerUserId,
        string symbol, string baseAsset, string quoteAsset, decimal price, decimal quantity, CancellationToken ct)
    {
        var response = await http.PostAsJsonAsync("/internal/executions", new
        {
            executionId,
            buyOrderId,
            sellOrderId,
            buyerUserId,
            sellerUserId,
            symbol,
            baseAsset,
            quoteAsset,
            price = Money.Format(price),
            quantity = Money.Format(quantity),
        }, Json, ct);
        await EnsureOkAsync(response, ct);
    }

    private static async Task EnsureOkAsync(HttpResponseMessage response, CancellationToken ct)
    {
        if (response.IsSuccessStatusCode) return;
        var code = "wallet_error";
        var message = $"The wallet service returned {(int)response.StatusCode}";
        try
        {
            using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync(ct));
            if (document.RootElement.TryGetProperty("code", out var codeElement)) code = codeElement.GetString() ?? code;
            if (document.RootElement.TryGetProperty("message", out var messageElement)) message = messageElement.GetString() ?? message;
        }
        catch (JsonException)
        {
            // Keep the default message.
        }
        throw new WalletRejectedException((int)response.StatusCode, code, message);
    }
}

public sealed record MarketTicker(string Symbol, string? Last, string? Bid, string? Ask, string? Volume24h, string? QuoteVolume24h, string? Time);

/// <summary>Reads the public market snapshot that the collector caches.</summary>
public sealed class MarketDataClient(HttpClient http, ILogger<MarketDataClient> logger)
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private IReadOnlyDictionary<string, MarketTicker>? cache;
    private DateTimeOffset cachedAt;
    private readonly SemaphoreSlim gate = new(1, 1);

    public async Task<IReadOnlyDictionary<string, MarketTicker>> TickersAsync(CancellationToken ct)
    {
        if (cache is not null && DateTimeOffset.UtcNow - cachedAt < TimeSpan.FromSeconds(3)) return cache;
        await gate.WaitAsync(ct);
        try
        {
            if (cache is not null && DateTimeOffset.UtcNow - cachedAt < TimeSpan.FromSeconds(3)) return cache;
            using var response = await http.GetAsync("/api/markets", ct);
            if (!response.IsSuccessStatusCode) return cache ?? new Dictionary<string, MarketTicker>();
            var body = await response.Content.ReadFromJsonAsync<MarketSnapshot>(Json, ct);
            cache = body?.Tickers?.ToDictionary(t => t.Symbol, StringComparer.OrdinalIgnoreCase)
                    ?? new Dictionary<string, MarketTicker>();
            cachedAt = DateTimeOffset.UtcNow;
            return cache;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException)
        {
            logger.LogWarning("market collector is not reachable: {Message}", ex.Message);
            return cache ?? new Dictionary<string, MarketTicker>();
        }
        finally
        {
            gate.Release();
        }
    }

    private sealed record MarketSnapshot(string? Provider, List<MarketTicker>? Tickers);
}
