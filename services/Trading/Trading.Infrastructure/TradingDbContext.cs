using Microsoft.EntityFrameworkCore;
using Tex.Trading.Application;
using Tex.Trading.Domain;

namespace Tex.Trading.Infrastructure;

public sealed class TradingDbContext(DbContextOptions<TradingDbContext> options)
    : DbContext(options), ITradingDbContext
{
    public DbSet<Instrument> Instruments => Set<Instrument>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<Execution> Executions => Set<Execution>();
    public DbSet<OutboxMessage> Outbox => Set<OutboxMessage>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.HasDefaultSchema("trading");

        model.Entity<Instrument>(entity =>
        {
            entity.ToTable("instruments");
            entity.HasKey(x => x.Symbol);
            entity.Property(x => x.Symbol).HasMaxLength(32);
            entity.Property(x => x.BaseAsset).HasMaxLength(16).IsRequired();
            entity.Property(x => x.QuoteAsset).HasMaxLength(16).IsRequired();
            entity.Property(x => x.Status).HasMaxLength(16).IsRequired();
            entity.Property(x => x.MinQuantity).HasColumnType("numeric(38,18)");
            entity.Property(x => x.MaxQuantity).HasColumnType("numeric(38,18)");
            entity.Property(x => x.MinNotional).HasColumnType("numeric(38,18)");
            entity.Property(x => x.Description).HasMaxLength(512);
            entity.Property(x => x.WebsiteUrl).HasMaxLength(256);
            entity.Property(x => x.WhitepaperUrl).HasMaxLength(256);
            entity.Property(x => x.ExplorerUrl).HasMaxLength(256);
            entity.Property(x => x.TwitterUrl).HasMaxLength(256);
            entity.HasData(
                new Instrument { Symbol = "BTCUSDT", BaseAsset = "BTC", QuoteAsset = "USDT", Status = "ACTIVE", PricePrecision = 2, QuantityPrecision = 6, MinQuantity = 0.00001m, MaxQuantity = 100m, MinNotional = 5m, TradingEnabled = true, Description = "Bitcoin is the first decentralized cryptocurrency, created in 2009.", WebsiteUrl = "https://bitcoin.org", WhitepaperUrl = "https://bitcoin.org/bitcoin.pdf", ExplorerUrl = "https://blockchain.com/explorer", TwitterUrl = "https://twitter.com/bitcoin" },
                new Instrument { Symbol = "ETHUSDT", BaseAsset = "ETH", QuoteAsset = "USDT", Status = "ACTIVE", PricePrecision = 2, QuantityPrecision = 4, MinQuantity = 0.0001m, MaxQuantity = 1000m, MinNotional = 5m, TradingEnabled = true, Description = "Ethereum is a decentralized platform for smart contracts and dApps.", WebsiteUrl = "https://ethereum.org", WhitepaperUrl = "https://ethereum.org/en/whitepaper", ExplorerUrl = "https://etherscan.io", TwitterUrl = "https://twitter.com/ethereum" },
                new Instrument { Symbol = "ETHBTC", BaseAsset = "ETH", QuoteAsset = "BTC", Status = "ACTIVE", PricePrecision = 6, QuantityPrecision = 4, MinQuantity = 0.0001m, MaxQuantity = 1000m, MinNotional = 0.0001m, TradingEnabled = true, Description = "Ethereum priced in Bitcoin.", WebsiteUrl = "https://ethereum.org", WhitepaperUrl = "https://ethereum.org/en/whitepaper", ExplorerUrl = "https://etherscan.io", TwitterUrl = "https://twitter.com/ethereum" });
        });

        model.Entity<Order>(entity =>
        {
            entity.ToTable("orders");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Symbol).HasMaxLength(32).IsRequired();
            entity.Property(x => x.Side).HasMaxLength(8).IsRequired();
            entity.Property(x => x.Type).HasMaxLength(8).IsRequired();
            entity.Property(x => x.Price).HasColumnType("numeric(38,18)");
            entity.Property(x => x.Quantity).HasColumnType("numeric(38,18)");
            entity.Property(x => x.FilledQuantity).HasColumnType("numeric(38,18)");
            entity.Property(x => x.RemainingQuantity).HasColumnType("numeric(38,18)");
            entity.Property(x => x.ReservedAsset).HasMaxLength(16).IsRequired();
            entity.Property(x => x.ReservedAmount).HasColumnType("numeric(38,18)");
            entity.Property(x => x.Status).HasMaxLength(24).IsRequired();
            entity.Property(x => x.RejectReason).HasMaxLength(256);
            entity.Property(x => x.Version).IsConcurrencyToken();
            entity.HasCheckConstraint("ck_orders_filled", "\"FilledQuantity\" >= 0 AND \"RemainingQuantity\" >= 0 AND \"FilledQuantity\" <= \"Quantity\"");
            entity.HasIndex(x => new { x.UserId, x.Status });
            entity.HasIndex(x => new { x.Symbol, x.Status });
            entity.HasIndex(x => x.CreatedAt);
        });

        model.Entity<Execution>(entity =>
        {
            entity.ToTable("executions");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Symbol).HasMaxLength(32).IsRequired();
            entity.Property(x => x.BaseAsset).HasMaxLength(16).IsRequired();
            entity.Property(x => x.QuoteAsset).HasMaxLength(16).IsRequired();
            entity.Property(x => x.Price).HasColumnType("numeric(38,18)");
            entity.Property(x => x.Quantity).HasColumnType("numeric(38,18)");
            entity.Property(x => x.QuoteQuantity).HasColumnType("numeric(38,18)");
            entity.Property(x => x.WalletError).HasMaxLength(256);
            entity.HasIndex(x => new { x.BuyerUserId, x.ExecutedAt });
            entity.HasIndex(x => new { x.SellerUserId, x.ExecutedAt });
            entity.HasIndex(x => x.WalletAppliedAt);
        });

        model.Entity<OutboxMessage>(entity =>
        {
            entity.ToTable("outbox");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Kind).HasMaxLength(16).IsRequired();
            entity.Property(x => x.Payload).HasColumnType("jsonb").IsRequired();
            entity.Property(x => x.LastError).HasMaxLength(512);
            entity.HasIndex(x => new { x.ProcessedAt, x.NextAttemptAt });
            entity.HasIndex(x => x.OrderId);
        });
    }
}
