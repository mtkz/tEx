using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Tex.Trading.Infrastructure;

public sealed class DesignTimeFactory : IDesignTimeDbContextFactory<TradingDbContext>
{
    public TradingDbContext CreateDbContext(string[] args)
    {
        var connection = Environment.GetEnvironmentVariable("DB_CONNECTION")
            ?? "Host=localhost;Port=55432;Database=tex;Username=tex;Password=tex";
        return new TradingDbContext(new DbContextOptionsBuilder<TradingDbContext>().UseNpgsql(connection).Options);
    }
}
