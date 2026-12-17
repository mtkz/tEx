using Microsoft.Extensions.Configuration;

namespace Tex.Framework;

public static class DatabaseConfig
{
    /// <summary>Reads DB_CONNECTION, then ConnectionStrings:Default.</summary>
    public static string Read(IConfiguration config)
    {
        var connection = config["DB_CONNECTION"];
        if (string.IsNullOrWhiteSpace(connection)) connection = config.GetConnectionString("Default");
        if (string.IsNullOrWhiteSpace(connection))
        {
            throw new InvalidOperationException("DB_CONNECTION is not set. Example: Host=localhost;Port=55432;Database=tex;Username=tex;Password=tex");
        }
        return connection;
    }
}
