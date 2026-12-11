using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Tex.Shared;
using Tex.Wallet.Domain;

namespace Tex.Wallet.Application;

/// <summary>
/// Wallet and ledger use cases. Every balance change runs inside one database
/// transaction and writes an immutable ledger entry with an idempotency key.
/// </summary>
public sealed class WalletService(IWalletDbContext db, IConfiguration config, ILogger<WalletService> logger)
{
    private static readonly string[] DemoAssets = ["USDT", "BTC", "ETH"];

    private bool DemoEnabled
    {
        get
        {
            var raw = config["DEMO_BALANCES"] ?? "true";
            return bool.TryParse(raw, out var enabled) && enabled
                   && !string.Equals(config["ASPNETCORE_ENVIRONMENT"], "Production", StringComparison.OrdinalIgnoreCase);
        }
    }

    private decimal DemoAmount(string asset) => asset switch
    {
        "USDT" => ReadDecimal("DEMO_USDT", 10000m),
        "BTC" => ReadDecimal("DEMO_BTC", 0.5m),
        "ETH" => ReadDecimal("DEMO_ETH", 5m),
        _ => 0m,
    };

    /// <summary>Gives a new test account its simulated balances once.</summary>
    public async Task EnsureDemoAsync(Guid userId, CancellationToken ct)
    {
        if (!DemoEnabled) return;

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        await LockUsersAsync([userId], ct);

        var key = $"demo:{userId}";
        if (await db.Operations.AnyAsync(o => o.Key == key, ct))
        {
            await tx.CommitAsync(ct);
            return;
        }

        var now = DateTimeOffset.UtcNow;
        foreach (var asset in DemoAssets)
        {
            var amount = Money.Round(DemoAmount(asset));
            if (!await db.Assets.AnyAsync(a => a.Code == asset, ct)) continue;
            var balance = await GetOrCreateBalanceAsync(userId, asset, ct);
            balance.Credit(amount);
            balance.Touch();
            db.LedgerEntries.Add(LedgerEntry.Create(balance, amount, 0m, LedgerKinds.DemoCredit,
                LedgerRefTypes.Demo, userId.ToString(),
                $"Development test funds: {Money.Format(amount)} {asset}", $"demo:{userId}:{asset}"));
        }
        db.Operations.Add(new WalletOperation { Key = key, Kind = "demo", CreatedAt = now });
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        logger.LogInformation("demo balances created user={UserId}", userId);
    }

    public async Task<IReadOnlyList<BalanceView>> GetBalancesAsync(Guid userId, CancellationToken ct)
    {
        await EnsureDemoAsync(userId, ct);
        var rows = await db.Balances.AsNoTracking().Where(b => b.UserId == userId).OrderBy(b => b.Asset).ToListAsync(ct);
        return rows.Select(ToView).ToList();
    }

    public async Task<BalanceView> GetBalanceAsync(Guid userId, string asset, CancellationToken ct)
    {
        await EnsureDemoAsync(userId, ct);
        var code = asset.Trim().ToUpperInvariant();
        var row = await db.Balances.AsNoTracking().SingleOrDefaultAsync(b => b.UserId == userId && b.Asset == code, ct)
                  ?? throw new WalletException(404, "asset_not_found", $"No balance for {code}");
        return ToView(row);
    }

    public async Task<(IReadOnlyList<object> Items, long Total)> GetLedgerAsync(Guid userId, string? asset, int skip, int take, CancellationToken ct)
    {
        var query = db.LedgerEntries.AsNoTracking().Where(e => e.UserId == userId);
        if (!string.IsNullOrWhiteSpace(asset))
        {
            var code = asset.Trim().ToUpperInvariant();
            query = query.Where(e => e.Asset == code);
        }
        var total = await query.LongCountAsync(ct);
        var rows = await query.OrderByDescending(e => e.Id).Skip(skip).Take(take).ToListAsync(ct);
        return (rows.Select(ToLedgerView).ToList(), total);
    }

    /// <summary>Reserves funds for an order. The same order id never reserves twice.</summary>
    public async Task<ReservationView> ReserveAsync(Guid orderId, Guid userId, string asset, decimal amount, CancellationToken ct)
    {
        var code = asset.Trim().ToUpperInvariant();
        if (amount <= 0m) throw new WalletException(400, "invalid_amount", "Amount must be positive");
        await EnsureDemoAsync(userId, ct);

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        await LockUsersAsync([userId], ct);

        var key = $"reserve:{orderId}";
        var reservation = await db.Reservations.SingleOrDefaultAsync(r => r.OrderId == orderId, ct);
        if (await db.Operations.AnyAsync(o => o.Key == key, ct))
        {
            await tx.CommitAsync(ct);
            if (reservation is null) throw new WalletException(409, "reservation_missing", "Reservation marker exists without a reservation");
            return ToView(reservation);
        }

        if (reservation is not null)
        {
            throw new WalletException(409, "reservation_exists", "This order already has a reservation");
        }

        var balance = await GetOrCreateBalanceAsync(userId, code, ct);
        if (balance.Available < amount)
        {
            throw new WalletException(409, "insufficient_funds",
                $"Not enough {code}. Available {Money.Format(balance.Available)}, required {Money.Format(amount)}");
        }

        balance.Hold(Money.Round(amount));
        balance.Touch();

        var now = DateTimeOffset.UtcNow;
        reservation = new OrderReservation
        {
            OrderId = orderId,
            UserId = userId,
            Asset = code,
            Amount = Money.Round(amount),
            Remaining = Money.Round(amount),
            Status = ReservationStatus.Active,
            CreatedAt = now,
            UpdatedAt = now,
        };
        db.Reservations.Add(reservation);
        db.LedgerEntries.Add(LedgerEntry.Create(balance, -amount, amount, LedgerKinds.Reserve,
            LedgerRefTypes.Order, orderId.ToString(),
            "Funds reserved for an open order", $"reserve:{orderId}"));
        db.Operations.Add(new WalletOperation { Key = key, Kind = "reserve", CreatedAt = now });
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return ToView(reservation);
    }

    /// <summary>Releases whatever is still reserved for an order. Safe to call twice.</summary>
    public async Task<ReservationView?> ReleaseAsync(Guid orderId, CancellationToken ct)
    {
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        var probe = await db.Reservations.AsNoTracking().SingleOrDefaultAsync(r => r.OrderId == orderId, ct);
        if (probe is null) return null;

        await LockUsersAsync([probe.UserId], ct);
        var reservation = await db.Reservations.SingleAsync(r => r.OrderId == orderId, ct);
        var key = $"release:{orderId}";
        if (await db.Operations.AnyAsync(o => o.Key == key, ct) || !reservation.IsOpen)
        {
            await tx.CommitAsync(ct);
            return ToView(reservation);
        }

        var balance = await GetOrCreateBalanceAsync(reservation.UserId, reservation.Asset, ct);
        var amount = reservation.Remaining;
        if (amount > 0m)
        {
            balance.Release(amount);
            balance.Touch();
            db.LedgerEntries.Add(LedgerEntry.Create(balance, amount, -amount, LedgerKinds.Release,
                LedgerRefTypes.Order, orderId.ToString(),
                "Unused order funds released", $"release:{orderId}"));
            reservation.Remaining = 0m;
        }
        reservation.Close();
        db.Operations.Add(new WalletOperation { Key = key, Kind = "release", CreatedAt = DateTimeOffset.UtcNow });
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return ToView(reservation);
    }

    /// <summary>
    /// Settles one matched execution: the buyer pays quote and receives base, the seller
    /// delivers base and receives quote. Idempotent by execution id.
    /// </summary>
    public async Task<ExecutionView> ExecuteAsync(
        Guid executionId, Guid buyOrderId, Guid sellOrderId, Guid buyerUserId, Guid sellerUserId,
        string symbol, string baseAsset, string quoteAsset, decimal price, decimal quantity, CancellationToken ct)
    {
        if (price <= 0m || quantity <= 0m) throw new WalletException(400, "invalid_execution", "Price and quantity must be positive");
        var baseCode = baseAsset.Trim().ToUpperInvariant();
        var quoteCode = quoteAsset.Trim().ToUpperInvariant();
        var quoteAmount = Money.Round(price * quantity);
        if (quoteAmount <= 0m) throw new WalletException(400, "invalid_execution", "Execution value is zero");

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        await LockUsersAsync([buyerUserId, sellerUserId], ct);

        var opKey = $"exec:{executionId}";
        if (await db.Operations.AnyAsync(o => o.Key == opKey, ct))
        {
            await tx.CommitAsync(ct);
            return new ExecutionView(executionId, symbol, Money.Format(price), Money.Format(quantity), Money.Format(quoteAmount));
        }

        var reservations = await db.Reservations
            .Where(r => r.OrderId == buyOrderId || r.OrderId == sellOrderId)
            .ToListAsync(ct);
        var buyReservation = reservations.SingleOrDefault(r => r.OrderId == buyOrderId)
            ?? throw new WalletException(409, "reservation_missing", "The buy order has no reservation");
        var sellReservation = reservations.SingleOrDefault(r => r.OrderId == sellOrderId)
            ?? throw new WalletException(409, "reservation_missing", "The sell order has no reservation");
        if (buyReservation.Asset != quoteCode || sellReservation.Asset != baseCode)
        {
            throw new WalletException(409, "reservation_mismatch", "Reservations do not match the traded assets");
        }
        if (buyReservation.Remaining < quoteAmount)
        {
            throw new WalletException(409, "reservation_short", "The buy reservation is smaller than this execution");
        }
        if (sellReservation.Remaining < quantity)
        {
            throw new WalletException(409, "reservation_short", "The sell reservation is smaller than this execution");
        }

        var now = DateTimeOffset.UtcNow;
        var buyerQuote = await GetOrCreateBalanceAsync(buyerUserId, quoteCode, ct);
        var buyerBase = await GetOrCreateBalanceAsync(buyerUserId, baseCode, ct);
        var sellerBase = await GetOrCreateBalanceAsync(sellerUserId, baseCode, ct);
        var sellerQuote = await GetOrCreateBalanceAsync(sellerUserId, quoteCode, ct);

        buyerQuote.SpendLocked(quoteAmount);
        buyerBase.Credit(quantity);
        sellerBase.SpendLocked(quantity);
        sellerQuote.Credit(quoteAmount);
        foreach (var balance in new[] { buyerQuote, buyerBase, sellerBase, sellerQuote }) balance.Touch();

        if (!buyerQuote.IsValid || !buyerBase.IsValid || !sellerBase.IsValid || !sellerQuote.IsValid)
        {
            throw new WalletException(409, "negative_balance", "The execution would produce a negative balance");
        }

        var label = $"{symbol} {Money.Format(quantity)} @ {Money.Format(price)}";
        db.LedgerEntries.Add(LedgerEntry.Create(buyerQuote, 0m, -quoteAmount, LedgerKinds.TradeDebit,
            LedgerRefTypes.Trade, executionId.ToString(), $"Buy {label}", $"{opKey}:buyer:{quoteCode}:debit"));
        db.LedgerEntries.Add(LedgerEntry.Create(buyerBase, quantity, 0m, LedgerKinds.TradeCredit,
            LedgerRefTypes.Trade, executionId.ToString(), $"Buy {label}", $"{opKey}:buyer:{baseCode}:credit"));
        db.LedgerEntries.Add(LedgerEntry.Create(sellerBase, 0m, -quantity, LedgerKinds.TradeDebit,
            LedgerRefTypes.Trade, executionId.ToString(), $"Sell {label}", $"{opKey}:seller:{baseCode}:debit"));
        db.LedgerEntries.Add(LedgerEntry.Create(sellerQuote, quoteAmount, 0m, LedgerKinds.TradeCredit,
            LedgerRefTypes.Trade, executionId.ToString(), $"Sell {label}", $"{opKey}:seller:{quoteCode}:credit"));

        buyReservation.Consume(quoteAmount);
        sellReservation.Consume(quantity);
        db.Operations.Add(new WalletOperation { Key = opKey, Kind = "execution", CreatedAt = now });
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return new ExecutionView(executionId, symbol, Money.Format(price), Money.Format(quantity), Money.Format(quoteAmount));
    }

    private async Task<Balance> GetOrCreateBalanceAsync(Guid userId, string asset, CancellationToken ct)
    {
        var balance = await db.Balances.SingleOrDefaultAsync(b => b.UserId == userId && b.Asset == asset, ct);
        if (balance is not null) return balance;
        if (!await db.Assets.AnyAsync(a => a.Code == asset, ct))
        {
            throw new WalletException(400, "unknown_asset", $"Asset {asset} is not supported");
        }
        balance = new Balance { UserId = userId, Asset = asset, Available = 0m, Locked = 0m, UpdatedAt = DateTimeOffset.UtcNow };
        db.Balances.Add(balance);
        return balance;
    }

    /// <summary>Serialises balance writers per user; the sort avoids deadlocks.</summary>
    private async Task LockUsersAsync(IEnumerable<Guid> userIds, CancellationToken ct)
    {
        // Advisory locks are a PostgreSQL feature; the SQLite test database skips them.
        if (db.Database.ProviderName?.Contains("Npgsql", StringComparison.Ordinal) != true) return;
        foreach (var id in userIds.Distinct().OrderBy(x => x))
        {
            await db.Database.ExecuteSqlInterpolatedAsync(
                $"SELECT pg_advisory_xact_lock(hashtextextended({"wallet:" + id}, 0))", ct);
        }
    }

    private decimal ReadDecimal(string key, decimal fallback)
    {
        var raw = config[key];
        return decimal.TryParse(raw, NumberStyles.Number, CultureInfo.InvariantCulture, out var value) && value >= 0m ? value : fallback;
    }

    private static BalanceView ToView(Balance balance) =>
        new(balance.Asset, Money.Format(balance.Available), Money.Format(balance.Locked), Money.Format(balance.Total));

    private static ReservationView ToView(OrderReservation reservation) =>
        new(reservation.OrderId, reservation.Asset, Money.Format(reservation.Amount), Money.Format(reservation.Remaining), reservation.Status);

    private static object ToLedgerView(LedgerEntry entry) => new
    {
        id = entry.Id,
        asset = entry.Asset,
        deltaAvailable = Money.Format(entry.DeltaAvailable),
        deltaLocked = Money.Format(entry.DeltaLocked),
        availableAfter = Money.Format(entry.AvailableAfter),
        lockedAfter = Money.Format(entry.LockedAfter),
        kind = entry.Kind,
        refType = entry.RefType,
        refId = entry.RefId,
        description = entry.Description,
        createdAt = entry.CreatedAt,
    };
}
