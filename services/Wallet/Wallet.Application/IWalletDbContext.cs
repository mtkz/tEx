using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Tex.Wallet.Domain;

namespace Tex.Wallet.Application;

/// <summary>
/// The persistence surface the application needs. The EF Core context in the
/// infrastructure layer implements it; the application never builds a context.
/// </summary>
public interface IWalletDbContext
{
    DbSet<Asset> Assets { get; }
    DbSet<Balance> Balances { get; }
    DbSet<LedgerEntry> LedgerEntries { get; }
    DbSet<OrderReservation> Reservations { get; }
    DbSet<WalletOperation> Operations { get; }

    DatabaseFacade Database { get; }

    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
