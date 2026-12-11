using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Tex.Wallet.Infrastructure;

public sealed class DesignTimeFactory : IDesignTimeDbContextFactory<WalletDbContext>
{
    public WalletDbContext CreateDbContext(string[] args)
    {
        var connection = Environment.GetEnvironmentVariable("DB_CONNECTION")
            ?? "Host=localhost;Port=55432;Database=tex;Username=tex;Password=tex";
        return new WalletDbContext(new DbContextOptionsBuilder<WalletDbContext>().UseNpgsql(connection).Options);
    }
}
