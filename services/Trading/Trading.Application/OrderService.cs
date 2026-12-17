using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Tex.Framework;
using Tex.Trading.Domain;

namespace Tex.Trading.Application;

public sealed record PlaceOrderRequest(string? Symbol, string? Side, string? Type, string? Price, string? Quantity);

public sealed class OrderService(
    ITradingDbContext db,
    IMatchingEngineClient engine,
    IWalletClient wallet,
    IMarketDataClient marketData,
    ILogger<OrderService> logger)
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private static readonly string[] OpenStatuses = [OrderStatus.Pending, OrderStatus.Open, OrderStatus.PartiallyFilled];
    private static readonly string[] ClosedStatuses = [OrderStatus.Filled, OrderStatus.Cancelled, OrderStatus.Rejected];

    public async Task<OrderOutcome> PlaceAsync(Guid userId, PlaceOrderRequest request, CancellationToken ct)
    {
        var symbol = (request.Symbol ?? "").Trim().ToUpperInvariant();
        if (symbol.Length == 0) return OrderOutcome.Fail(422, "invalid_symbol", "Symbol is required");
        var side = (request.Side ?? "").Trim().ToUpperInvariant();
        if (side is not ("BUY" or "SELL")) return OrderOutcome.Fail(422, "invalid_side", "Side must be BUY or SELL");
        var type = (request.Type ?? "LIMIT").Trim().ToUpperInvariant();
        if (type is not ("LIMIT" or "MARKET")) return OrderOutcome.Fail(422, "invalid_type", "Type must be LIMIT or MARKET");

        var instrument = await db.Instruments.AsNoTracking().SingleOrDefaultAsync(i => i.Symbol == symbol, ct);
        if (instrument is null) return OrderOutcome.Fail(422, "unknown_symbol", $"{symbol} is not a trading pair");
        if (!instrument.TradingEnabled || instrument.Status != "ACTIVE")
        {
            return OrderOutcome.Fail(422, "market_not_tradable", $"{symbol} is not open for trading");
        }

        if (!Money.TryParseStrict(request.Quantity, out var quantity))
        {
            return OrderOutcome.Fail(422, "invalid_quantity", "Quantity must be a positive decimal string");
        }
        if (!Money.HasAtMostDecimals(quantity, instrument.QuantityPrecision))
        {
            return OrderOutcome.Fail(422, "quantity_precision", $"Quantity allows at most {instrument.QuantityPrecision} decimals");
        }
        if (quantity < instrument.MinQuantity)
        {
            return OrderOutcome.Fail(422, "min_quantity", $"Minimum quantity is {Money.Format(instrument.MinQuantity)} {instrument.BaseAsset}");
        }
        if (quantity > instrument.MaxQuantity)
        {
            return OrderOutcome.Fail(422, "max_quantity", $"Maximum quantity is {Money.Format(instrument.MaxQuantity)} {instrument.BaseAsset}");
        }

        decimal? price = null;
        if (type == "LIMIT")
        {
            if (!Money.TryParseStrict(request.Price, out var parsedPrice))
            {
                return OrderOutcome.Fail(422, "invalid_price", "Price must be a positive decimal string");
            }
            if (!Money.HasAtMostDecimals(parsedPrice, instrument.PricePrecision))
            {
                return OrderOutcome.Fail(422, "price_precision", $"Price allows at most {instrument.PricePrecision} decimals");
            }
            price = parsedPrice;
        }

        string reservedAsset;
        decimal reservedAmount;
        decimal notional;
        try
        {
            if (side == "BUY" && type == "MARKET")
            {
                var book = await engine.BookAsync(symbol, 200, ct);
                var (cost, enough) = EstimateBuy(book.Asks, quantity);
                if (!enough) return OrderOutcome.Fail(422, "insufficient_liquidity", "The internal order book cannot fill this market buy");
                reservedAsset = instrument.QuoteAsset;
                reservedAmount = cost;
                notional = cost;
            }
            else if (side == "SELL" && type == "MARKET")
            {
                var book = await engine.BookAsync(symbol, 200, ct);
                var bestBid = book.Bids.FirstOrDefault();
                if (bestBid is null || !Money.TryParse(bestBid.Price, out var bid))
                {
                    return OrderOutcome.Fail(422, "insufficient_liquidity", "The internal order book has no buyers right now");
                }
                reservedAsset = instrument.BaseAsset;
                reservedAmount = quantity;
                notional = Money.Round(bid * quantity);
            }
            else if (side == "BUY")
            {
                reservedAsset = instrument.QuoteAsset;
                reservedAmount = Money.Round(price!.Value * quantity);
                notional = reservedAmount;
            }
            else
            {
                reservedAsset = instrument.BaseAsset;
                reservedAmount = quantity;
                notional = Money.Round(price!.Value * quantity);
            }
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            logger.LogWarning("matching engine unavailable during validation: {Message}", ex.Message);
            return OrderOutcome.Fail(503, "engine_unavailable", "The matching engine is not reachable. Try again");
        }

        if (notional < instrument.MinNotional)
        {
            return OrderOutcome.Fail(422, "min_notional",
                $"Minimum order value is {Money.Format(instrument.MinNotional)} {instrument.QuoteAsset}");
        }
        if (reservedAmount <= 0) return OrderOutcome.Fail(422, "invalid_amount", "The order value is zero");

        var now = DateTimeOffset.UtcNow;
        var order = new Order
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Symbol = symbol,
            Side = side,
            Type = type,
            Price = price,
            Quantity = quantity,
            FilledQuantity = 0m,
            RemainingQuantity = quantity,
            Status = OrderStatus.Pending,
            ReservedAsset = reservedAsset,
            ReservedAmount = reservedAmount,
            CreatedAt = now,
            UpdatedAt = now,
            Version = 1,
        };

        try
        {
            await wallet.ReserveAsync(order.Id, userId, reservedAsset, reservedAmount, ct);
        }
        catch (WalletRejectedException ex)
        {
            var status = ex.Code == "insufficient_funds" ? 422 : 503;
            return OrderOutcome.Fail(status, ex.Code, ex.Message);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            logger.LogWarning("wallet service unavailable: {Message}", ex.Message);
            return OrderOutcome.Fail(503, "wallet_unavailable", "The wallet service is not reachable. Try again");
        }

        var command = new EngineCommand(
            Guid.NewGuid().ToString("N"), order.Id.ToString(), userId.ToString(), symbol,
            side, type, price is null ? null : Money.Format(price.Value), Money.Format(quantity));
        db.Orders.Add(order);
        db.Outbox.Add(new OutboxMessage
        {
            Id = Guid.NewGuid(),
            Kind = "submit",
            OrderId = order.Id,
            Payload = JsonSerializer.Serialize(command, Json),
            CreatedAt = now,
            NextAttemptAt = now,
        });

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "could not persist order {OrderId}", order.Id);
            await ReleaseQuietlyAsync(order.Id, ct);
            return OrderOutcome.Fail(500, "order_persist_failed", "The order could not be saved");
        }

        db.ChangeTracker.Clear();
        var processed = await WaitForChangeAsync(order.Id, OrderStatus.Pending, ct) ?? order;
        return OrderOutcome.Ok(processed);
    }

    public async Task<OrderOutcome> CancelAsync(Guid userId, Guid orderId, CancellationToken ct)
    {
        var order = await db.Orders.AsNoTracking().SingleOrDefaultAsync(o => o.Id == orderId && o.UserId == userId, ct);
        if (order is null) return OrderOutcome.Fail(404, "not_found", "Order not found");
        if (OrderStatus.IsTerminal(order.Status))
        {
            return OrderOutcome.Fail(409, "order_closed", $"This order is already {order.Status}");
        }

        var pendingCancel = await db.Outbox.AnyAsync(m => m.OrderId == orderId && m.Kind == "cancel" && m.ProcessedAt == null, ct);
        if (!pendingCancel)
        {
            var now = DateTimeOffset.UtcNow;
            db.Outbox.Add(new OutboxMessage
            {
                Id = Guid.NewGuid(),
                Kind = "cancel",
                OrderId = orderId,
                CreatedAt = now,
                NextAttemptAt = now,
            });
            await db.SaveChangesAsync(ct);
            db.ChangeTracker.Clear();
        }
        var processed = await WaitForChangeAsync(orderId, order.Status, ct) ?? order;
        return OrderOutcome.Ok(processed);
    }

    public async Task<Order?> GetAsync(Guid userId, Guid orderId, CancellationToken ct) =>
        await db.Orders.AsNoTracking().SingleOrDefaultAsync(o => o.Id == orderId && o.UserId == userId, ct);

    public async Task<(IReadOnlyList<Order> Items, long Total)> ListAsync(
        Guid userId, bool open, string? symbol, string? status, int skip, int take, CancellationToken ct)
    {
        var query = db.Orders.AsNoTracking().Where(o => o.UserId == userId);
        if (open)
        {
            query = query.Where(o => OpenStatuses.Contains(o.Status));
        }
        else
        {
            query = ClosedStatuses.Contains(status ?? "") ? query.Where(o => o.Status == status) : query.Where(o => ClosedStatuses.Contains(o.Status));
        }
        if (!string.IsNullOrWhiteSpace(symbol))
        {
            var code = symbol.Trim().ToUpperInvariant();
            query = query.Where(o => o.Symbol == code);
        }
        var total = await query.LongCountAsync(ct);
        var items = await query.OrderByDescending(o => o.CreatedAt).Skip(skip).Take(take).ToListAsync(ct);
        return (items, total);
    }

    public async Task<(IReadOnlyList<Execution> Items, long Total)> TradesAsync(Guid userId, string? symbol, int skip, int take, CancellationToken ct)
    {
        var query = db.Executions.AsNoTracking().Where(e => e.BuyerUserId == userId || e.SellerUserId == userId);
        if (!string.IsNullOrWhiteSpace(symbol))
        {
            var code = symbol.Trim().ToUpperInvariant();
            query = query.Where(e => e.Symbol == code);
        }
        var total = await query.LongCountAsync(ct);
        var items = await query.OrderByDescending(e => e.ExecutedAt).Skip(skip).Take(take).ToListAsync(ct);
        return (items, total);
    }

    public async Task<IReadOnlyList<object>> MarketsAsync(CancellationToken ct)
    {
        var instruments = await db.Instruments.AsNoTracking().OrderBy(i => i.Symbol).ToListAsync(ct);
        var tickers = await marketData.TickersAsync(ct);
        return instruments.Select(instrument =>
        {
            tickers.TryGetValue(instrument.Symbol, out var ticker);
            return (object)new
            {
                symbol = instrument.Symbol,
                baseAsset = instrument.BaseAsset,
                quoteAsset = instrument.QuoteAsset,
                status = instrument.Status,
                tradingEnabled = instrument.TradingEnabled,
                pricePrecision = instrument.PricePrecision,
                quantityPrecision = instrument.QuantityPrecision,
                minQuantity = Money.Format(instrument.MinQuantity),
                maxQuantity = Money.Format(instrument.MaxQuantity),
                minNotional = Money.Format(instrument.MinNotional),
                lastPrice = ticker?.Last,
                volume24h = ticker?.Volume24h,
                quoteVolume24h = ticker?.QuoteVolume24h,
                change24h = (string?)null,
                marketTime = ticker?.Time,
                description = instrument.Description,
                websiteUrl = instrument.WebsiteUrl,
                whitepaperUrl = instrument.WhitepaperUrl,
                explorerUrl = instrument.ExplorerUrl,
                twitterUrl = instrument.TwitterUrl,
            };
        }).ToList();
    }

    /// <summary>Cost of buying the full quantity from the given asks; false when depth is short.</summary>
    private static (decimal Cost, bool Enough) EstimateBuy(List<EngineLevel> asks, decimal quantity)
    {
        var remaining = quantity;
        var cost = 0m;
        foreach (var level in asks)
        {
            if (remaining <= 0) break;
            if (!Money.TryParse(level.Price, out var price) || !Money.TryParse(level.Quantity, out var available)) continue;
            var take = Math.Min(remaining, available);
            cost += price * take;
            remaining -= take;
        }
        return (Money.Round(cost), remaining <= 0m);
    }

    /// <summary>Waits a short time for the outbox worker so the response shows the new status.</summary>
    private async Task<Order?> WaitForChangeAsync(Guid orderId, string previousStatus, CancellationToken ct)
    {
        var deadline = DateTimeOffset.UtcNow.AddMilliseconds(1500);
        while (DateTimeOffset.UtcNow < deadline)
        {
            var order = await db.Orders.AsNoTracking().SingleOrDefaultAsync(o => o.Id == orderId, ct);
            if (order is null || order.Status != previousStatus) return order;
            await Task.Delay(75, ct);
        }
        return await db.Orders.AsNoTracking().SingleOrDefaultAsync(o => o.Id == orderId, ct);
    }

    private async Task ReleaseQuietlyAsync(Guid orderId, CancellationToken ct)
    {
        try
        {
            await wallet.ReleaseAsync(orderId, ct);
        }
        catch (Exception ex)
        {
            logger.LogWarning("could not release reservation after a failed order save: {Message}", ex.Message);
        }
    }
}
