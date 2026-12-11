namespace Tex.Wallet.Domain;

/// <summary>A tradable or holdable asset that the wallet knows about.</summary>
public sealed class Asset
{
    public string Code { get; set; } = "";
    public string Name { get; set; } = "";
    public int Decimals { get; set; }
    public bool Enabled { get; set; } = true;
}

/// <summary>
/// Current spendable and held funds of one user in one asset. The balance is a
/// projection of the ledger; every mutation below adds no entry by itself, the
/// application layer writes the matching ledger entry in the same transaction.
/// </summary>
public sealed class Balance
{
    public Guid UserId { get; set; }
    public string Asset { get; set; } = "";
    public decimal Available { get; set; }
    public decimal Locked { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public long Version { get; set; }

    public decimal Total => Available + Locked;

    /// <summary>Available funds are positive and no funds are held.</summary>
    public bool IsValid => Available >= 0m && Locked >= 0m;

    /// <summary>Moves funds from available to locked.</summary>
    public void Hold(decimal amount)
    {
        Available -= amount;
        Locked += amount;
    }

    /// <summary>Moves unused reserved funds from locked back to available.</summary>
    public void Release(decimal amount)
    {
        Locked -= amount;
        Available += amount;
    }

    /// <summary>Adds funds that are ready to spend.</summary>
    public void Credit(decimal amount) => Available += amount;

    /// <summary>Removes spent funds that were held.</summary>
    public void SpendLocked(decimal amount) => Locked -= amount;

    /// <summary>Marks the row as changed for EF Core's concurrency token.</summary>
    public void Touch()
    {
        Version++;
        UpdatedAt = DateTimeOffset.UtcNow;
    }
}

/// <summary>Known ledger entry kinds. Stored as text so history stays readable.</summary>
public static class LedgerKinds
{
    public const string DemoCredit = "demo_credit";
    public const string Reserve = "reserve";
    public const string Release = "release";
    public const string TradeDebit = "trade_debit";
    public const string TradeCredit = "trade_credit";
}

/// <summary>References that a ledger entry can point at.</summary>
public static class LedgerRefTypes
{
    public const string Demo = "demo";
    public const string Order = "order";
    public const string Trade = "trade";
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

    /// <summary>
    /// Builds an entry from the balance after the change, so the recorded
    /// "after" values can never disagree with the balance row.
    /// </summary>
    public static LedgerEntry Create(
        Balance balance,
        decimal deltaAvailable,
        decimal deltaLocked,
        string kind,
        string refType,
        string refId,
        string description,
        string operationId) => new()
    {
        UserId = balance.UserId,
        Asset = balance.Asset,
        DeltaAvailable = deltaAvailable,
        DeltaLocked = deltaLocked,
        AvailableAfter = balance.Available,
        LockedAfter = balance.Locked,
        Kind = kind,
        RefType = refType,
        RefId = refId,
        Description = description,
        OperationId = operationId,
        CreatedAt = DateTimeOffset.UtcNow,
    };
}

/// <summary>Lifecycle states of a reservation.</summary>
public static class ReservationStatus
{
    public const string Active = "active";
    public const string Released = "released";
    public const string Consumed = "consumed";
}

/// <summary>Funds set aside for one open order.</summary>
public sealed class OrderReservation
{
    public Guid OrderId { get; set; }
    public Guid UserId { get; set; }
    public string Asset { get; set; } = "";
    public decimal Amount { get; set; }
    public decimal Remaining { get; set; }
    public string Status { get; set; } = ReservationStatus.Active;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public bool IsOpen => Status == ReservationStatus.Active;

    /// <summary>Consumes part of the reservation for a settled execution.</summary>
    public void Consume(decimal amount)
    {
        Remaining -= amount;
        if (Remaining == 0m) Status = ReservationStatus.Consumed;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    /// <summary>Closes the reservation and returns the remaining amount.</summary>
    public void Close()
    {
        Status = ReservationStatus.Released;
        UpdatedAt = DateTimeOffset.UtcNow;
    }
}

/// <summary>Idempotency marker for an internal operation.</summary>
public sealed class WalletOperation
{
    public string Key { get; set; } = "";
    public string Kind { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; }
}
