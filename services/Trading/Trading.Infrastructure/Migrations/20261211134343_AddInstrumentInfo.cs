using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Tex.Trading.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddInstrumentInfo : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Description",
                schema: "trading",
                table: "instruments",
                type: "character varying(512)",
                maxLength: 512,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ExplorerUrl",
                schema: "trading",
                table: "instruments",
                type: "character varying(256)",
                maxLength: 256,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TwitterUrl",
                schema: "trading",
                table: "instruments",
                type: "character varying(256)",
                maxLength: 256,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "WebsiteUrl",
                schema: "trading",
                table: "instruments",
                type: "character varying(256)",
                maxLength: 256,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "WhitepaperUrl",
                schema: "trading",
                table: "instruments",
                type: "character varying(256)",
                maxLength: 256,
                nullable: true);

            migrationBuilder.UpdateData(
                schema: "trading",
                table: "instruments",
                keyColumn: "Symbol",
                keyValue: "BTCUSDT",
                columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" },
                values: new object[] { "Bitcoin is the first decentralized cryptocurrency, created in 2009.", "https://blockchain.com/explorer", "https://twitter.com/bitcoin", "https://bitcoin.org", "https://bitcoin.org/bitcoin.pdf" });

            migrationBuilder.UpdateData(
                schema: "trading",
                table: "instruments",
                keyColumn: "Symbol",
                keyValue: "ETHBTC",
                columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" },
                values: new object[] { "Ethereum priced in Bitcoin.", "https://etherscan.io", "https://twitter.com/ethereum", "https://ethereum.org", "https://ethereum.org/en/whitepaper" });

            migrationBuilder.UpdateData(
                schema: "trading",
                table: "instruments",
                keyColumn: "Symbol",
                keyValue: "ETHUSDT",
                columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" },
                values: new object[] { "Ethereum is a decentralized platform for smart contracts and dApps.", "https://etherscan.io", "https://twitter.com/ethereum", "https://ethereum.org", "https://ethereum.org/en/whitepaper" });

            migrationBuilder.UpdateData(schema: "trading", table: "instruments", keyColumn: "Symbol", keyValue: "SOLUSDT", columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" }, values: new object[] { "Solana is a high-performance blockchain for decentralized apps.", "https://explorer.solana.com", "https://twitter.com/solana", "https://solana.com", "https://solana.com/solana-whitepaper.pdf" });
            migrationBuilder.UpdateData(schema: "trading", table: "instruments", keyColumn: "Symbol", keyValue: "BNBUSDT", columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" }, values: new object[] { "BNB is the native token of BNB Chain.", "https://bscscan.com", "https://twitter.com/BNBChain", "https://www.bnbchain.org", "https://github.com/bnb-chain/whitepaper" });
            migrationBuilder.UpdateData(schema: "trading", table: "instruments", keyColumn: "Symbol", keyValue: "XRPUSDT", columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" }, values: new object[] { "XRP is a digital asset for fast, low-cost payments.", "https://xrpscan.com", "https://twitter.com/Ripple", "https://ripple.com", "https://ripple.com/files/ripple_consensus_whitepaper.pdf" });
            migrationBuilder.UpdateData(schema: "trading", table: "instruments", keyColumn: "Symbol", keyValue: "ADAUSDT", columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" }, values: new object[] { "Cardano is a proof-of-stake blockchain platform.", "https://cardanoscan.io", "https://twitter.com/Cardano", "https://cardano.org", "https://docs.cardano.org/introduction" });
            migrationBuilder.UpdateData(schema: "trading", table: "instruments", keyColumn: "Symbol", keyValue: "DOGEUSDT", columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" }, values: new object[] { "Dogecoin is a peer-to-peer digital currency.", "https://dogechain.info", "https://twitter.com/dogecoin", "https://dogecoin.com", null });
            migrationBuilder.UpdateData(schema: "trading", table: "instruments", keyColumn: "Symbol", keyValue: "AVAXUSDT", columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" }, values: new object[] { "Avalanche is a platform for decentralized applications.", "https://snowtrace.io", "https://twitter.com/avax", "https://www.avax.network", "https://www.avax.network/whitepapers" });
            migrationBuilder.UpdateData(schema: "trading", table: "instruments", keyColumn: "Symbol", keyValue: "LINKUSDT", columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" }, values: new object[] { "Chainlink provides decentralized oracle networks.", "https://etherscan.io", "https://twitter.com/chainlink", "https://chain.link", "https://research.chain.link/whitepaper-v2.pdf" });
            migrationBuilder.UpdateData(schema: "trading", table: "instruments", keyColumn: "Symbol", keyValue: "ATOMUSDT", columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" }, values: new object[] { "Cosmos enables interoperable blockchains.", "https://www.mintscan.io", "https://twitter.com/cosmoshub", "https://cosmos.network", "https://v1.cosmos.network/resources/whitepaper" });
            migrationBuilder.UpdateData(schema: "trading", table: "instruments", keyColumn: "Symbol", keyValue: "DOTUSDT", columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" }, values: new object[] { "Polkadot connects multiple specialized blockchains.", "https://polkadot.subscan.io", "https://twitter.com/Polkadot", "https://polkadot.network", "https://polkadot.network/PolkaDotPaper.pdf" });
            migrationBuilder.UpdateData(schema: "trading", table: "instruments", keyColumn: "Symbol", keyValue: "LTCUSDT", columns: new[] { "Description", "ExplorerUrl", "TwitterUrl", "WebsiteUrl", "WhitepaperUrl" }, values: new object[] { "Litecoin is a peer-to-peer cryptocurrency.", "https://blockchair.com/litecoin", "https://twitter.com/litecoin", "https://litecoin.org", "https://litecoin.org" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Description",
                schema: "trading",
                table: "instruments");

            migrationBuilder.DropColumn(
                name: "ExplorerUrl",
                schema: "trading",
                table: "instruments");

            migrationBuilder.DropColumn(
                name: "TwitterUrl",
                schema: "trading",
                table: "instruments");

            migrationBuilder.DropColumn(
                name: "WebsiteUrl",
                schema: "trading",
                table: "instruments");

            migrationBuilder.DropColumn(
                name: "WhitepaperUrl",
                schema: "trading",
                table: "instruments");
        }
    }
}
