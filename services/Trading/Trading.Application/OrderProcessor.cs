using System.Net;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Tex.Framework;
using Tex.Trading.Domain;


namespace Tex.Trading.Application;

public sealed record EngineCommand(
    string CommandId, string OrderId, string UserId, string Symbol,
    string Side, string Type, string? Price, string Quantity);

/// <summary>
/// Turns outbox messages into matching engine commands and applies engine results
/// exactly once. It never marks an order filled on its own.
/// </summary>
public sealed class OrderProcessor(
    ITradingDbContext db,
    IMatchingEngineClient engine,
    IWalletClient wallet,
    IAccountNotifier hub,
    ILogger<OrderProcessor> logger)
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public async Task ProcessOutboxAsync(OutboxMessage message, CancellationToken ct)
    {
        if (message.ProcessedAt is not null) return;
        switch (message.Kind)
        {
            case "submit":
                await ProcessSubmitAsync(message, ct);
                break;
            case "cancel":
                await ProcessCancelAsync(message, ct);
                break;
            default:
                message.ProcessedAt = DateTimeOffset.UtcNow;
                await db.SaveChangesAsync(ct);
                break;
        }
    }

    private async Task ProcessSubmitAsync(OutboxMessage message, CancellationToken ct)
    {
        var order = await db.Orders.SingleOrDefaultAsync(o => o.Id == message.OrderId, ct);
        if (order is null || order.Status != OrderStatus.Pending)
        {
            message.ProcessedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync(ct);
            return;
        }

        var command = JsonSerializer.Deserialize<EngineCommand>(message.Payload, Json)
                      ?? throw new InvalidOperationException("outbox payload is not a command");
        try
        {
            var result = await engine.SubmitAsync(command, ct);
            message.ProcessedAt = DateTimeOffset.UtcNow;
            message.LastError = null;
            await ApplyResultAsync(result, message, ct);
        }
        catch (EngineRejectedException ex)
        {
            order.Status = OrderStatus.Rejected;
            order.RejectReason = Truncate(ex.Message, 256);
            order.UpdatedAt = DateTimeOffset.UtcNow;
            order.Version++;
            message.ProcessedAt = DateTimeOffset.UtcNow;
            message.LastError = Truncate(ex.Message, 512);
            await db.SaveChangesAsync(ct);
            logger.LogWarning("order rejected by engine order={OrderId}: {Message}", order.Id, ex.Message);
            hub.Publish(order.UserId, "order.updated", Views.Order(order));
            await TryReleaseAsync(order.Id, ct);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            await PostponeAsync(message, ex.Message, ct);
        }
    }

    private async Task ProcessCancelAsync(OutboxMessage message, CancellationToken ct)
    {
        var order = await db.Orders.SingleOrDefaultAsync(o => o.Id == message.OrderId, ct);
        if (order is null)
        {
            message.ProcessedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync(ct);
            return;
        }
        if (OrderStatus.IsTerminal(order.Status))
        {
            message.ProcessedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync(ct);
            await TryReleaseAsync(order.Id, ct);
            return;
        }

        try
        {
            var result = await engine.CancelAsync(order.Id, ct);
            order.UpdatedAt = DateTimeOffset.UtcNow;
            order.Version++;
            if (result.Status == OrderStatus.Filled)
            {
                // It matched before the cancel reached the engine.
                order.Status = OrderStatus.Filled;
                order.FilledQuantity = ParseDecimal(result.FilledQuantity);
                order.RemainingQuantity = ParseDecimal(result.RemainingQuantity);
            }
            else
            {
                order.Status = OrderStatus.Cancelled;
                order.CancelledAt = DateTimeOffset.UtcNow;
                if (result.Status != "NOT_FOUND")
                {
                    order.FilledQuantity = ParseDecimal(result.FilledQuantity);
                    order.RemainingQuantity = ParseDecimal(result.RemainingQuantity);
                }
            }
            message.ProcessedAt = DateTimeOffset.UtcNow;
            message.LastError = null;
            await db.SaveChangesAsync(ct);
            hub.Publish(order.UserId, "order.updated", Views.Order(order));
            await TryReleaseAsync(order.Id, ct);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            await PostponeAsync(message, ex.Message, ct);
        }
    }

    /// <summary>Applies one engine result: executions, order states, events, wallet settlement.</summary>
    public async Task ApplyResultAsync(EngineResult result, OutboxMessage? message, CancellationToken ct)
    {
        var states = result.Orders
            .Select(state => (State: state, Id: ParseGuid(state.OrderId)))
            .Where(item => item.Id is not null)
            .ToList();
        var ids = states.Select(item => item.Id!.Value).ToList();
        var orders = await db.Orders.Where(o => ids.Contains(o.Id)).ToListAsync(ct);
        var byId = orders.ToDictionary(o => o.Id);

        var executions = new List<Execution>();
        foreach (var fill in result.Executions)
        {
            var executionId = ParseGuid(fill.Id);
            var buyOrderId = ParseGuid(fill.BuyOrderId);
            var sellOrderId = ParseGuid(fill.SellOrderId);
            var buyerId = ParseGuid(fill.BuyerUserId);
            var sellerId = ParseGuid(fill.SellerUserId);
            if (executionId is null || buyOrderId is null || sellOrderId is null || buyerId is null || sellerId is null) continue;
            if (await db.Executions.AnyAsync(e => e.Id == executionId, ct)) continue;

            byId.TryGetValue(buyOrderId.Value, out var buyOrder);
            var instrument = await db.Instruments.AsNoTracking().SingleOrDefaultAsync(i => i.Symbol == fill.Symbol, ct);
            var price = ParseDecimal(fill.Price);
            var quantity = ParseDecimal(fill.Quantity);
            var execution = new Execution
            {
                Id = executionId.Value,
                Sequence = fill.Sequence,
                Symbol = fill.Symbol,
                BaseAsset = instrument?.BaseAsset ?? buyOrder?.ReservedAsset ?? "",
                QuoteAsset = instrument?.QuoteAsset ?? "",
                Price = price,
                Quantity = quantity,
                QuoteQuantity = Money.Round(price * quantity),
                BuyOrderId = buyOrderId.Value,
                SellOrderId = sellOrderId.Value,
                BuyerUserId = buyerId.Value,
                SellerUserId = sellerId.Value,
                ExecutedAt = ParseTime(fill.ExecutedAt),
            };
            db.Executions.Add(execution);
            executions.Add(execution);
        }

        foreach (var (state, id) in states)
        {
            if (!byId.TryGetValue(id!.Value, out var order)) continue;
            // The engine is authoritative for execution state.
            if (order.Status == OrderStatus.Rejected) continue;
            order.Status = state.Status;
            order.FilledQuantity = ParseDecimal(state.FilledQuantity);
            order.RemainingQuantity = ParseDecimal(state.RemainingQuantity);
            order.UpdatedAt = DateTimeOffset.UtcNow;
            if (order.Status == OrderStatus.Cancelled) order.CancelledAt = DateTimeOffset.UtcNow;
            order.Version++;
        }

        if (message is not null) message.ProcessedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);

        foreach (var order in orders)
        {
            hub.Publish(order.UserId, "order.updated", Views.Order(order));
        }
        foreach (var execution in executions)
        {
            await ApplyExecutionAsync(execution.Id, ct);
        }
        foreach (var order in orders)
        {
            await TryReleaseAsync(order.Id, ct);
        }
    }

    /// <summary>Settles one execution in the wallet exactly once.</summary>
    public async Task ApplyExecutionAsync(Guid executionId, CancellationToken ct)
    {
        var execution = await db.Executions.SingleOrDefaultAsync(e => e.Id == executionId, ct);
        if (execution is null || execution.WalletAppliedAt is not null) return;

        try
        {
            await wallet.ExecuteAsync(execution.Id, execution.BuyOrderId, execution.SellOrderId,
                execution.BuyerUserId, execution.SellerUserId, execution.Symbol,
                execution.BaseAsset, execution.QuoteAsset, execution.Price, execution.Quantity, ct);
            execution.WalletAppliedAt = DateTimeOffset.UtcNow;
            execution.WalletError = null;
            execution.WalletNextAttemptAt = null;
            await db.SaveChangesAsync(ct);
        }
        catch (WalletRejectedException ex)
        {
            execution.WalletAttempts++;
            execution.WalletError = Truncate(ex.Message, 256);
            execution.WalletNextAttemptAt = DateTimeOffset.UtcNow.Add(Backoff(execution.WalletAttempts));
            await db.SaveChangesAsync(ct);
            logger.LogError("wallet settlement failed execution={ExecutionId} code={Code}: {Message}", execution.Id, ex.Code, ex.Message);
            return;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            execution.WalletAttempts++;
            execution.WalletError = Truncate(ex.Message, 256);
            execution.WalletNextAttemptAt = DateTimeOffset.UtcNow.Add(Backoff(execution.WalletAttempts));
            await db.SaveChangesAsync(ct);
            logger.LogWarning("wallet service unavailable for execution={ExecutionId}: {Message}", execution.Id, ex.Message);
            return;
        }

        hub.Publish(execution.BuyerUserId, "trade.executed", Views.Trade(execution, execution.BuyerUserId));
        hub.Publish(execution.SellerUserId, "trade.executed", Views.Trade(execution, execution.SellerUserId));
        hub.Publish(execution.BuyerUserId, "wallet.changed", new { reason = "trade", asset = execution.QuoteAsset });
        hub.Publish(execution.SellerUserId, "wallet.changed", new { reason = "trade", asset = execution.QuoteAsset });
        logger.LogInformation("execution settled id={ExecutionId} symbol={Symbol} price={Price} quantity={Quantity}",
            execution.Id, execution.Symbol, Money.Format(execution.Price), Money.Format(execution.Quantity));

        await TryReleaseAsync(execution.BuyOrderId, ct);
        await TryReleaseAsync(execution.SellOrderId, ct);
    }

    /// <summary>Releases the unused part of a closed order, after all its executions settled.</summary>
    public async Task TryReleaseAsync(Guid orderId, CancellationToken ct)
    {
        var order = await db.Orders.SingleOrDefaultAsync(o => o.Id == orderId, ct);
        if (order is null || order.ReservationReleasedAt is not null) return;
        if (!OrderStatus.IsTerminal(order.Status)) return;

        var pending = await db.Executions.AnyAsync(
            e => (e.BuyOrderId == orderId || e.SellOrderId == orderId) && e.WalletAppliedAt == null, ct);
        if (pending) return;

        try
        {
            await wallet.ReleaseAsync(orderId, ct);
            order.ReservationReleasedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync(ct);
            hub.Publish(order.UserId, "wallet.changed", new { reason = "order.closed", asset = order.ReservedAsset });
            logger.LogInformation("reservation released order={OrderId}", order.Id);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or WalletRejectedException)
        {
            logger.LogWarning("reservation release failed order={OrderId}: {Message}", orderId, ex.Message);
        }
    }

    private async Task PostponeAsync(OutboxMessage message, string error, CancellationToken ct)
    {
        message.Attempts++;
        message.LastError = Truncate(error, 512);
        message.NextAttemptAt = DateTimeOffset.UtcNow.Add(Backoff(message.Attempts));
        await db.SaveChangesAsync(ct);
        logger.LogWarning("matching engine unavailable for order={OrderId} attempt={Attempt}: {Message}",
            message.OrderId, message.Attempts, error);
    }

    private static TimeSpan Backoff(int attempts)
    {
        var seconds = Math.Min(Math.Pow(2, Math.Min(attempts, 5)), 30);
        return TimeSpan.FromSeconds(seconds + Random.Shared.NextDouble() * 0.5);
    }

    private static Guid? ParseGuid(string raw) => Guid.TryParse(raw, out var id) ? id : null;

    private static decimal ParseDecimal(string raw) =>
        Money.TryParse(raw, out var value) ? value : throw new InvalidOperationException($"The engine returned an invalid decimal: {raw}");

    private static DateTimeOffset ParseTime(string raw) =>
        DateTimeOffset.TryParse(raw, null, System.Globalization.DateTimeStyles.RoundtripKind, out var value) ? value : DateTimeOffset.UtcNow;

    private static string Truncate(string value, int length) => value.Length <= length ? value : value[..length];
}

/// <summary>Wraps a request outcome so endpoints can return a stable error body.</summary>
public sealed record OrderOutcome(Order? Order, ApiError? Error, int Status)
{
    public static OrderOutcome Ok(Order order) => new(order, null, 0);
    public static OrderOutcome Fail(int status, string code, string message) => new(null, new ApiError(code, message), status);
}
