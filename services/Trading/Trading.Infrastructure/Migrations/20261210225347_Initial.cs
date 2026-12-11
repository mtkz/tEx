using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Tex.Trading.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class Initial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "trading");

            migrationBuilder.CreateTable(
                name: "executions",
                schema: "trading",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Sequence = table.Column<long>(type: "bigint", nullable: false),
                    Symbol = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    BaseAsset = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    QuoteAsset = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    Price = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    Quantity = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    QuoteQuantity = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    BuyOrderId = table.Column<Guid>(type: "uuid", nullable: false),
                    SellOrderId = table.Column<Guid>(type: "uuid", nullable: false),
                    BuyerUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    SellerUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    ExecutedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    WalletAppliedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    WalletAttempts = table.Column<int>(type: "integer", nullable: false),
                    WalletNextAttemptAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    WalletError = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_executions", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "instruments",
                schema: "trading",
                columns: table => new
                {
                    Symbol = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    BaseAsset = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    QuoteAsset = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    Status = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    PricePrecision = table.Column<int>(type: "integer", nullable: false),
                    QuantityPrecision = table.Column<int>(type: "integer", nullable: false),
                    MinQuantity = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    MaxQuantity = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    MinNotional = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    TradingEnabled = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_instruments", x => x.Symbol);
                });

            migrationBuilder.CreateTable(
                name: "orders",
                schema: "trading",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Symbol = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    Side = table.Column<string>(type: "character varying(8)", maxLength: 8, nullable: false),
                    Type = table.Column<string>(type: "character varying(8)", maxLength: 8, nullable: false),
                    Price = table.Column<decimal>(type: "numeric(38,18)", nullable: true),
                    Quantity = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    FilledQuantity = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    RemainingQuantity = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    Status = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false),
                    ReservedAsset = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    ReservedAmount = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CancelledAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ReservationReleasedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    RejectReason = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    Version = table.Column<long>(type: "bigint", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_orders", x => x.Id);
                    table.CheckConstraint("ck_orders_filled", "\"FilledQuantity\" >= 0 AND \"RemainingQuantity\" >= 0 AND \"FilledQuantity\" <= \"Quantity\"");
                });

            migrationBuilder.CreateTable(
                name: "outbox",
                schema: "trading",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Kind = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    OrderId = table.Column<Guid>(type: "uuid", nullable: false),
                    Payload = table.Column<string>(type: "jsonb", nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ProcessedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    Attempts = table.Column<int>(type: "integer", nullable: false),
                    NextAttemptAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    LastError = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_outbox", x => x.Id);
                });

            migrationBuilder.InsertData(
                schema: "trading",
                table: "instruments",
                columns: new[] { "Symbol", "BaseAsset", "MaxQuantity", "MinNotional", "MinQuantity", "PricePrecision", "QuantityPrecision", "QuoteAsset", "Status", "TradingEnabled" },
                values: new object[,]
                {
                    { "BTCUSDT", "BTC", 100m, 5m, 0.00001m, 2, 6, "USDT", "ACTIVE", true },
                    { "ETHBTC", "ETH", 1000m, 0.0001m, 0.0001m, 6, 4, "BTC", "ACTIVE", true },
                    { "ETHUSDT", "ETH", 1000m, 5m, 0.0001m, 2, 4, "USDT", "ACTIVE", true }
                });

            migrationBuilder.CreateIndex(
                name: "IX_executions_BuyerUserId_ExecutedAt",
                schema: "trading",
                table: "executions",
                columns: new[] { "BuyerUserId", "ExecutedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_executions_SellerUserId_ExecutedAt",
                schema: "trading",
                table: "executions",
                columns: new[] { "SellerUserId", "ExecutedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_executions_WalletAppliedAt",
                schema: "trading",
                table: "executions",
                column: "WalletAppliedAt");

            migrationBuilder.CreateIndex(
                name: "IX_orders_CreatedAt",
                schema: "trading",
                table: "orders",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_orders_Symbol_Status",
                schema: "trading",
                table: "orders",
                columns: new[] { "Symbol", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_orders_UserId_Status",
                schema: "trading",
                table: "orders",
                columns: new[] { "UserId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_outbox_OrderId",
                schema: "trading",
                table: "outbox",
                column: "OrderId");

            migrationBuilder.CreateIndex(
                name: "IX_outbox_ProcessedAt_NextAttemptAt",
                schema: "trading",
                table: "outbox",
                columns: new[] { "ProcessedAt", "NextAttemptAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "executions",
                schema: "trading");

            migrationBuilder.DropTable(
                name: "instruments",
                schema: "trading");

            migrationBuilder.DropTable(
                name: "orders",
                schema: "trading");

            migrationBuilder.DropTable(
                name: "outbox",
                schema: "trading");
        }
    }
}
