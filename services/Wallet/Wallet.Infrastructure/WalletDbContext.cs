using Microsoft.EntityFrameworkCore;
using Tex.Wallet.Application;
using Tex.Wallet.Domain;

namespace Tex.Wallet.Infrastructure;

public sealed class WalletDbContext(DbContextOptions<WalletDbContext> options)
    : DbContext(options), IWalletDbContext
{
    public DbSet<Asset> Assets => Set<Asset>();
    public DbSet<Balance> Balances => Set<Balance>();
    public DbSet<LedgerEntry> LedgerEntries => Set<LedgerEntry>();
    public DbSet<OrderReservation> Reservations => Set<OrderReservation>();
    public DbSet<WalletOperation> Operations => Set<WalletOperation>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.HasDefaultSchema("wallet");

        model.Entity<Asset>(entity =>
        {
            entity.ToTable("assets");
            entity.HasKey(x => x.Code);
            entity.Property(x => x.Code).HasMaxLength(16);
            entity.Property(x => x.Name).HasMaxLength(64).IsRequired();
            entity.HasData(
                new Asset { Code = "USDT", Name = "Tether USD", Decimals = 6, Enabled = true },
                new Asset { Code = "BTC", Name = "Bitcoin", Decimals = 8, Enabled = true },
                new Asset { Code = "ETH", Name = "Ether", Decimals = 8, Enabled = true });
        });

        model.Entity<Balance>(entity =>
        {
            entity.ToTable("balances");
            entity.HasKey(x => new { x.UserId, x.Asset });
            entity.Property(x => x.Asset).HasMaxLength(16);
            entity.Property(x => x.Available).HasColumnType("numeric(38,18)");
            entity.Property(x => x.Locked).HasColumnType("numeric(38,18)");
            entity.Ignore(x => x.Total);
            entity.Ignore(x => x.IsValid);
            entity.Property(x => x.Version).IsConcurrencyToken();
            entity.HasCheckConstraint("ck_balances_non_negative", "\"Available\" >= 0 AND \"Locked\" >= 0");
            entity.HasOne<Asset>().WithMany().HasForeignKey(x => x.Asset);
        });

        model.Entity<LedgerEntry>(entity =>
        {
            entity.ToTable("ledger_entries");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Id).UseIdentityAlwaysColumn();
            entity.Property(x => x.Asset).HasMaxLength(16);
            entity.Property(x => x.DeltaAvailable).HasColumnType("numeric(38,18)");
            entity.Property(x => x.DeltaLocked).HasColumnType("numeric(38,18)");
            entity.Property(x => x.AvailableAfter).HasColumnType("numeric(38,18)");
            entity.Property(x => x.LockedAfter).HasColumnType("numeric(38,18)");
            entity.Property(x => x.Kind).HasMaxLength(32).IsRequired();
            entity.Property(x => x.RefType).HasMaxLength(32);
            entity.Property(x => x.RefId).HasMaxLength(64);
            entity.Property(x => x.Description).HasMaxLength(256);
            entity.Property(x => x.OperationId).HasMaxLength(160).IsRequired();
            entity.HasIndex(x => x.OperationId).IsUnique();
            entity.HasIndex(x => new { x.UserId, x.CreatedAt });
            entity.HasIndex(x => new { x.UserId, x.Asset, x.CreatedAt });
        });

        model.Entity<OrderReservation>(entity =>
        {
            entity.ToTable("reservations");
            entity.HasKey(x => x.OrderId);
            entity.Property(x => x.Asset).HasMaxLength(16);
            entity.Property(x => x.Amount).HasColumnType("numeric(38,18)");
            entity.Property(x => x.Remaining).HasColumnType("numeric(38,18)");
            entity.Property(x => x.Status).HasMaxLength(16).IsRequired();
            entity.HasCheckConstraint("ck_reservations_remaining", "\"Remaining\" >= 0");
        });

        model.Entity<WalletOperation>(entity =>
        {
            entity.ToTable("operations");
            entity.HasKey(x => x.Key);
            entity.Property(x => x.Key).HasMaxLength(160);
            entity.Property(x => x.Kind).HasMaxLength(32).IsRequired();
        });
    }
}
