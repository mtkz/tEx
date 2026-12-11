using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Tex.User.Infrastructure;

public sealed class DesignTimeFactory : IDesignTimeDbContextFactory<UserDbContext>
{
    public UserDbContext CreateDbContext(string[] args)
    {
        var connection = Environment.GetEnvironmentVariable("DB_CONNECTION")
            ?? "Host=localhost;Port=55432;Database=tex;Username=tex;Password=tex";
        return new UserDbContext(new DbContextOptionsBuilder<UserDbContext>().UseNpgsql(connection).Options);
    }
}
