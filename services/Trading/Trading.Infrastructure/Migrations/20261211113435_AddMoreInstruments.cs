using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Tex.Trading.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddMoreInstruments : Migration
    {
        /// <inheritdoc />
protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                schema: "trading",
                table: "instruments",
                columns: new[] { "Symbol", "BaseAsset", "MaxQuantity", "MinNotional", "MinQuantity", "PricePrecision", "QuantityPrecision", "QuoteAsset", "Status", "TradingEnabled" },
                values: new object[,]
                {
                    { "SOLUSDT", "SOL", 1000m, 5m, 0.01m, 2, 4, "USDT", "ACTIVE", true },
                    { "BNBUSDT", "BNB", 1000m, 5m, 0.001m, 2, 4, "USDT", "ACTIVE", true },
                    { "XRPUSDT", "XRP", 100000m, 5m, 1m, 4, 4, "USDT", "ACTIVE", true },
                    { "ADAUSDT", "ADA", 100000m, 5m, 1m, 4, 4, "USDT", "ACTIVE", true },
                    { "DOGEUSDT", "DOGE", 1000000m, 5m, 1m, 5, 2, "USDT", "ACTIVE", true },
                    { "AVAXUSDT", "AVAX", 1000m, 5m, 0.01m, 2, 4, "USDT", "ACTIVE", true },
                    { "LINKUSDT", "LINK", 1000m, 5m, 0.01m, 2, 4, "USDT", "ACTIVE", true },
                    { "ATOMUSDT", "ATOM", 100000m, 5m, 1m, 4, 4, "USDT", "ACTIVE", true },
                    { "DOTUSDT", "DOT", 1000m, 5m, 0.01m, 2, 4, "USDT", "ACTIVE", true },
                    { "LTCUSDT", "LTC", 1000m, 5m, 0.001m, 2, 4, "USDT", "ACTIVE", true }
                });
        }

        /// <inheritdoc />
protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                schema: "trading",
                table: "instruments",
                keyColumn: "Symbol",
                keyValues: new object[] { "SOLUSDT", "BNBUSDT", "XRPUSDT", "ADAUSDT", "DOGEUSDT", "AVAXUSDT", "LINKUSDT", "ATOMUSDT", "DOTUSDT", "LTCUSDT" });
        }
    }
}
