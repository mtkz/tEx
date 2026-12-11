using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Tex.Trading.Domain;

namespace Tex.Trading.Application;

/// <summary>The persistence surface the trading use cases need.</summary>
public interface ITradingDbContext
{
    DbSet<Instrument> Instruments { get; }
    DbSet<Order> Orders { get; }
    DbSet<Execution> Executions { get; }
    DbSet<OutboxMessage> Outbox { get; }
    DatabaseFacade Database { get; }
    ChangeTracker ChangeTracker { get; }
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}

/// <summary>Pushes a real-time event to one user's account sockets.</summary>
public interface IAccountNotifier
{
    void Publish(Guid userId, string eventName, object data);
}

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

public sealed record MarketTicker(string Symbol, string? Last, string? Bid, string? Ask, string? Volume24h, string? QuoteVolume24h, string? Time);

/// <summary>The engine refused the command; the order cannot be accepted.</summary>
public sealed class EngineRejectedException(string message) : Exception(message);

public sealed class WalletRejectedException(int status, string code, string message) : Exception(message)
{
    public int Status { get; } = status;
    public string Code { get; } = code;
}

/// <summary>Commands and queries towards the internal matching engine.</summary>
public interface IMatchingEngineClient
{
    Task<EngineResult> SubmitAsync(object command, CancellationToken ct);
    Task<EngineCancelResult> CancelAsync(Guid orderId, CancellationToken ct);
    Task<EngineBook> BookAsync(string symbol, int depth, CancellationToken ct);
}

/// <summary>Balance operations owned by the wallet and ledger service.</summary>
public interface IWalletClient
{
    Task ReserveAsync(Guid orderId, Guid userId, string asset, decimal amount, CancellationToken ct);
    Task ReleaseAsync(Guid orderId, CancellationToken ct);
    Task ExecuteAsync(Guid executionId, Guid buyOrderId, Guid sellOrderId, Guid buyerUserId, Guid sellerUserId,
        string symbol, string baseAsset, string quoteAsset, decimal price, decimal quantity, CancellationToken ct);
}

/// <summary>Public external market snapshot; it never contains internal orders.</summary>
public interface IMarketDataClient
{
    Task<IReadOnlyDictionary<string, MarketTicker>> TickersAsync(CancellationToken ct);
}
