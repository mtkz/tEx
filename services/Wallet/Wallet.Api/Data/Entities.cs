namespace Tex.Wallet.Data;

public sealed class Asset
{
    public string Code { get; set; } = "";
    public string Name { get; set; } = "";
    public int Decimals { get; set; }
    public bool Enabled { get; set; } = true;
}

public sealed class Balance
{
    public Guid UserId { get; set; }
    public string Asset { get; set; } = "";
    public decimal Available { get; set; }
    public decimal Locked { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public long Version { get; set; }
    public decimal Total => Available + Locked;
}

/// <summary>Immutable record of every balance movement. Never updated or deleted.</summary>
public sealed class LedgerEntry
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public string Asset { get; set; } = "";
    public decimal DeltaAvailable { get; set; }
    public decimal DeltaLocked { get; set; }
    public decimal AvailableAfter { get; set; }
    public decimal LockedAfter { get; set; }
    public string Kind { get; set; } = "";
    public string? RefType { get; set; }
    public string? RefId { get; set; }
    public string? Description { get; set; }
    public string OperationId { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; }
}

/// <summary>Funds set aside for one open order.</summary>
public sealed class OrderReservation
{
    public Guid OrderId { get; set; }
    public Guid UserId { get; set; }
    public string Asset { get; set; } = "";
    public decimal Amount { get; set; }
    public decimal Remaining { get; set; }
    public string Status { get; set; } = "active";
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
}

/// <summary>Idempotency marker for an internal operation.</summary>
public sealed class WalletOperation
{
    public string Key { get; set; } = "";
    public string Kind { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; }
}
