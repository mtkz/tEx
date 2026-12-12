namespace Tex.Trading.Domain;

public sealed class Instrument
{
    public string Symbol { get; set; } = "";
    public string BaseAsset { get; set; } = "";
    public string QuoteAsset { get; set; } = "";
    public string Status { get; set; } = "ACTIVE";
    public int PricePrecision { get; set; }
    public int QuantityPrecision { get; set; }
    public decimal MinQuantity { get; set; }
    public decimal MaxQuantity { get; set; }
    public decimal MinNotional { get; set; }
    public bool TradingEnabled { get; set; }
    public string? Description { get; set; }
    public string? WebsiteUrl { get; set; }
    public string? WhitepaperUrl { get; set; }
    public string? ExplorerUrl { get; set; }
    public string? TwitterUrl { get; set; }
}

public sealed class Order
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Symbol { get; set; } = "";
    public string Side { get; set; } = "";
    public string Type { get; set; } = "";
    public decimal? Price { get; set; }
    public decimal Quantity { get; set; }
    public decimal FilledQuantity { get; set; }
    public decimal RemainingQuantity { get; set; }
    public string Status { get; set; } = OrderStatus.Pending;
    public string ReservedAsset { get; set; } = "";
    public decimal ReservedAmount { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public DateTimeOffset? CancelledAt { get; set; }
    public DateTimeOffset? ReservationReleasedAt { get; set; }
    public string? RejectReason { get; set; }
    public long Version { get; set; }
}

/// <summary>One matched execution reported by the matching engine.</summary>
public sealed class Execution
{
    public Guid Id { get; set; }
    public long Sequence { get; set; }
    public string Symbol { get; set; } = "";
    public string BaseAsset { get; set; } = "";
    public string QuoteAsset { get; set; } = "";
    public decimal Price { get; set; }
    public decimal Quantity { get; set; }
    public decimal QuoteQuantity { get; set; }
    public Guid BuyOrderId { get; set; }
    public Guid SellOrderId { get; set; }
    public Guid BuyerUserId { get; set; }
    public Guid SellerUserId { get; set; }
    public DateTimeOffset ExecutedAt { get; set; }
    public DateTimeOffset? WalletAppliedAt { get; set; }
    public int WalletAttempts { get; set; }
    public DateTimeOffset? WalletNextAttemptAt { get; set; }
    public string? WalletError { get; set; }
}

/// <summary>Transactional outbox for matching engine commands.</summary>
public sealed class OutboxMessage
{
    public Guid Id { get; set; }
    public string Kind { get; set; } = "";
    public Guid OrderId { get; set; }
    public string Payload { get; set; } = "{}";
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? ProcessedAt { get; set; }
    public int Attempts { get; set; }
    public DateTimeOffset NextAttemptAt { get; set; }
    public string? LastError { get; set; }
}

/// <summary>
/// Canonical order status values and the transitions the domain allows.
/// Stored as strings so the database schema and migrations stay unchanged.
/// </summary>
public static class OrderStatus
{
    public const string Pending = "PENDING";
    public const string Open = "OPEN";
    public const string PartiallyFilled = "PARTIALLY_FILLED";
    public const string Filled = "FILLED";
    public const string Cancelled = "CANCELLED";
    public const string Rejected = "REJECTED";

    public static bool IsOpen(string status) =>
        status is Pending or Open or PartiallyFilled;

    public static bool IsTerminal(string status) =>
        status is Filled or Cancelled or Rejected;

    public static bool CanTransition(string from, string to) => (from, to) switch
    {
        (Pending, Open) => true,
        (Pending, PartiallyFilled) => true,
        (Pending, Filled) => true,
        (Pending, Cancelled) => true,
        (Pending, Rejected) => true,
        (Open, PartiallyFilled) => true,
        (Open, Filled) => true,
        (Open, Cancelled) => true,
        (Open, Rejected) => true,
        (PartiallyFilled, Filled) => true,
        (PartiallyFilled, Cancelled) => true,
        (PartiallyFilled, Rejected) => true,
        _ => false,
    };
}
