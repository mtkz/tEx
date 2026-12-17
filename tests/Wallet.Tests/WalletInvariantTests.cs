using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using Tex.Framework;
using Tex.Wallet.Domain;
using Tex.Wallet.Infrastructure;
using Tex.Wallet.Application;

namespace Wallet.Tests;

/// <summary>Financial invariants of the wallet and ledger service.</summary>
public sealed class WalletInvariantTests : IDisposable
{
    private readonly string path = Path.Combine(Path.GetTempPath(), $"tex-wallet-{Guid.NewGuid():N}.db");
    private readonly WalletDbContext db;
    private readonly WalletService service;

    public WalletInvariantTests()
    {
        db = new WalletDbContext(new DbContextOptionsBuilder<WalletDbContext>()
            .UseSqlite($"Data Source={path}")
            .Options);
        db.Database.EnsureCreated();
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["DEMO_BALANCES"] = "true",
            ["DEMO_USDT"] = "10000",
            ["DEMO_BTC"] = "0.5",
            ["DEMO_ETH"] = "5",
        }).Build();
        service = new WalletService(db, config, NullLogger<WalletService>.Instance);
    }

    public void Dispose()
    {
        db.Dispose();
        if (File.Exists(path)) File.Delete(path);
    }

    [Fact]
    public async Task Demo_balances_are_created_once()
    {
        var alice = Guid.NewGuid();
        await service.EnsureDemoAsync(alice, default);
        await service.EnsureDemoAsync(alice, default);

        Assert.Equal(10000m, await Available(alice, "USDT"));
        Assert.Equal(0.5m, await Available(alice, "BTC"));
        Assert.Equal(5m, await Available(alice, "ETH"));
        Assert.Equal(3, await db.LedgerEntries.CountAsync(e => e.UserId == alice));
        Assert.Equal(1, await db.Operations.CountAsync(o => o.Key == $"demo:{alice}"));
    }

    [Fact]
    public async Task Reserve_moves_available_to_locked()
    {
        var alice = Guid.NewGuid();
        await service.ReserveAsync(Guid.NewGuid(), alice, "USDT", 100m, default);

        Assert.Equal(9900m, await Available(alice, "USDT"));
        Assert.Equal(100m, await Locked(alice, "USDT"));
        Assert.Equal(10000m, await Available(alice, "USDT") + await Locked(alice, "USDT"));
    }

    [Fact]
    public async Task Reserve_is_idempotent_for_the_same_order()
    {
        var alice = Guid.NewGuid();
        var order = Guid.NewGuid();
        await service.ReserveAsync(order, alice, "USDT", 100m, default);
        await service.ReserveAsync(order, alice, "USDT", 100m, default);

        Assert.Equal(9900m, await Available(alice, "USDT"));
        Assert.Equal(100m, await Locked(alice, "USDT"));
        Assert.Equal(1, await db.LedgerEntries.CountAsync(e => e.UserId == alice && e.Kind == "reserve"));
    }

    [Fact]
    public async Task Reserve_rejects_insufficient_funds_without_changing_balances()
    {
        var alice = Guid.NewGuid();
        var error = await Assert.ThrowsAsync<WalletException>(() =>
            service.ReserveAsync(Guid.NewGuid(), alice, "USDT", 20000m, default));

        Assert.Equal("insufficient_funds", error.Code);
        Assert.Equal(10000m, await Available(alice, "USDT"));
        Assert.Equal(0m, await Locked(alice, "USDT"));
    }

    [Fact]
    public async Task Release_returns_the_remaining_amount_and_is_idempotent()
    {
        var alice = Guid.NewGuid();
        var order = Guid.NewGuid();
        await service.ReserveAsync(order, alice, "USDT", 1000m, default);

        var first = await service.ReleaseAsync(order, default);
        var second = await service.ReleaseAsync(order, default);

        Assert.Equal("released", first!.Status);
        Assert.Equal("released", second!.Status);
        Assert.Equal(10000m, await Available(alice, "USDT"));
        Assert.Equal(0m, await Locked(alice, "USDT"));
    }

    [Fact]
    public async Task Execution_moves_funds_between_buyer_and_seller()
    {
        var buyer = Guid.NewGuid();
        var seller = Guid.NewGuid();
        var buyOrder = Guid.NewGuid();
        var sellOrder = Guid.NewGuid();
        await service.ReserveAsync(buyOrder, buyer, "USDT", 1000m, default);
        await service.ReserveAsync(sellOrder, seller, "BTC", 0.01m, default);

        await service.ExecuteAsync(Guid.NewGuid(), buyOrder, sellOrder, buyer, seller,
            "BTCUSDT", "BTC", "USDT", 100000m, 0.01m, default);

        Assert.Equal(9000m, await Available(buyer, "USDT"));
        Assert.Equal(0m, await Locked(buyer, "USDT"));
        Assert.Equal(0.51m, await Available(buyer, "BTC"));
        Assert.Equal(0.49m, await Available(seller, "BTC"));
        Assert.Equal(0m, await Locked(seller, "BTC"));
        Assert.Equal(11000m, await Available(seller, "USDT"));
        Assert.Equal("consumed", await db.Reservations.Where(r => r.OrderId == buyOrder).Select(r => r.Status).SingleAsync());
    }

    [Fact]
    public async Task Execution_is_idempotent_by_execution_id()
    {
        var buyer = Guid.NewGuid();
        var seller = Guid.NewGuid();
        var buyOrder = Guid.NewGuid();
        var sellOrder = Guid.NewGuid();
        await service.ReserveAsync(buyOrder, buyer, "USDT", 1000m, default);
        await service.ReserveAsync(sellOrder, seller, "BTC", 0.01m, default);
        var execution = Guid.NewGuid();

        await service.ExecuteAsync(execution, buyOrder, sellOrder, buyer, seller, "BTCUSDT", "BTC", "USDT", 100000m, 0.01m, default);
        var ledgerAfterFirst = await db.LedgerEntries.CountAsync();
        await service.ExecuteAsync(execution, buyOrder, sellOrder, buyer, seller, "BTCUSDT", "BTC", "USDT", 100000m, 0.01m, default);

        Assert.Equal(ledgerAfterFirst, await db.LedgerEntries.CountAsync());
        Assert.Equal(9000m, await Available(buyer, "USDT"));
        Assert.Equal(0.51m, await Available(buyer, "BTC"));
        Assert.Equal(11000m, await Available(seller, "USDT"));
    }

    [Fact]
    public async Task Execution_cannot_spend_more_than_the_reservation()
    {
        var buyer = Guid.NewGuid();
        var seller = Guid.NewGuid();
        var buyOrder = Guid.NewGuid();
        var sellOrder = Guid.NewGuid();
        await service.ReserveAsync(buyOrder, buyer, "USDT", 100m, default);
        await service.ReserveAsync(sellOrder, seller, "BTC", 0.01m, default);

        var error = await Assert.ThrowsAsync<WalletException>(() =>
            service.ExecuteAsync(Guid.NewGuid(), buyOrder, sellOrder, buyer, seller,
                "BTCUSDT", "BTC", "USDT", 100000m, 0.01m, default));

        Assert.Equal("reservation_short", error.Code);
        Assert.Equal(9900m, await Available(buyer, "USDT"));
        Assert.Equal(100m, await Locked(buyer, "USDT"));
        Assert.Equal(0.49m, await Available(seller, "BTC"));
        Assert.Equal(0.01m, await Locked(seller, "BTC"));
    }

    [Fact]
    public async Task Ledger_reconciles_with_the_balance()
    {
        var alice = Guid.NewGuid();
        await service.EnsureDemoAsync(alice, default);
        await service.ReserveAsync(Guid.NewGuid(), alice, "USDT", 250m, default);

        var balance = await db.Balances.AsNoTracking().SingleAsync(b => b.UserId == alice && b.Asset == "USDT");
        var ledger = await db.LedgerEntries.AsNoTracking()
            .Where(e => e.UserId == alice && e.Asset == "USDT")
            .ToListAsync();
        var available = ledger.Sum(e => e.DeltaAvailable);
        var locked = ledger.Sum(e => e.DeltaLocked);

        Assert.Equal(balance.Available, available);
        Assert.Equal(balance.Locked, locked);
        Assert.Equal(10000m, balance.Available + balance.Locked);
    }

    [Fact]
    public async Task Money_helpers_keep_decimal_precision()
    {
        Assert.True(Money.TryParse("0.00000001", out var value));
        Assert.Equal("0.00000001", Money.Format(value));
        Assert.False(Money.TryParseStrict("0", out _));
        Assert.False(Money.TryParseStrict("-1", out _));
        Assert.True(Money.HasAtMostDecimals(0.001m, 3));
        Assert.False(Money.HasAtMostDecimals(0.0001m, 3));
    }

    private async Task<decimal> Available(Guid userId, string asset) =>
        await db.Balances.AsNoTracking().Where(b => b.UserId == userId && b.Asset == asset).Select(b => b.Available).SingleAsync();

    private async Task<decimal> Locked(Guid userId, string asset) =>
        await db.Balances.AsNoTracking().Where(b => b.UserId == userId && b.Asset == asset).Select(b => b.Locked).SingleAsync();
}
