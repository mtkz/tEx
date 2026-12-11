using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Tex.Wallet.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class Initial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "wallet");

            migrationBuilder.CreateTable(
                name: "assets",
                schema: "wallet",
                columns: table => new
                {
                    Code = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    Name = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    Decimals = table.Column<int>(type: "integer", nullable: false),
                    Enabled = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_assets", x => x.Code);
                });

            migrationBuilder.CreateTable(
                name: "ledger_entries",
                schema: "wallet",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityAlwaysColumn),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Asset = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    DeltaAvailable = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    DeltaLocked = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    AvailableAfter = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    LockedAfter = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    Kind = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    RefType = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    RefId = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    Description = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    OperationId = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ledger_entries", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "operations",
                schema: "wallet",
                columns: table => new
                {
                    Key = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    Kind = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_operations", x => x.Key);
                });

            migrationBuilder.CreateTable(
                name: "reservations",
                schema: "wallet",
                columns: table => new
                {
                    OrderId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Asset = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    Amount = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    Remaining = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    Status = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_reservations", x => x.OrderId);
                    table.CheckConstraint("ck_reservations_remaining", "\"Remaining\" >= 0");
                });

            migrationBuilder.CreateTable(
                name: "balances",
                schema: "wallet",
                columns: table => new
                {
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Asset = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    Available = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    Locked = table.Column<decimal>(type: "numeric(38,18)", nullable: false),
                    UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    Version = table.Column<long>(type: "bigint", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_balances", x => new { x.UserId, x.Asset });
                    table.CheckConstraint("ck_balances_non_negative", "\"Available\" >= 0 AND \"Locked\" >= 0");
                    table.ForeignKey(
                        name: "FK_balances_assets_Asset",
                        column: x => x.Asset,
                        principalSchema: "wallet",
                        principalTable: "assets",
                        principalColumn: "Code",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                schema: "wallet",
                table: "assets",
                columns: new[] { "Code", "Decimals", "Enabled", "Name" },
                values: new object[,]
                {
                    { "BTC", 8, true, "Bitcoin" },
                    { "ETH", 8, true, "Ether" },
                    { "USDT", 6, true, "Tether USD" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_balances_Asset",
                schema: "wallet",
                table: "balances",
                column: "Asset");

            migrationBuilder.CreateIndex(
                name: "IX_ledger_entries_OperationId",
                schema: "wallet",
                table: "ledger_entries",
                column: "OperationId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ledger_entries_UserId_Asset_CreatedAt",
                schema: "wallet",
                table: "ledger_entries",
                columns: new[] { "UserId", "Asset", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_ledger_entries_UserId_CreatedAt",
                schema: "wallet",
                table: "ledger_entries",
                columns: new[] { "UserId", "CreatedAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "balances",
                schema: "wallet");

            migrationBuilder.DropTable(
                name: "ledger_entries",
                schema: "wallet");

            migrationBuilder.DropTable(
                name: "operations",
                schema: "wallet");

            migrationBuilder.DropTable(
                name: "reservations",
                schema: "wallet");

            migrationBuilder.DropTable(
                name: "assets",
                schema: "wallet");
        }
    }
}
