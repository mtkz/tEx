'use client';
import { Link } from "react-router-dom";
import { useI18n } from "../../../shared/i18n";
import { fmtPrice, fmtVolume, prettySymbol } from "../../../shared/format";
import type { Market } from "../../../shared/api/types";
import type { Ticker } from "../../../shared/types";
import { Sparkline } from "../../../components/Sparkline";

type Props = {
  markets: Market[];
  tickers: Record<string, Ticker>;
  sparklines?: Record<string, number[]>;
  status: "connecting" | "open" | "closed";
};

export function TopMarketsCard({ markets, tickers, sparklines, status }: Props) {
  const { t } = useI18n();
  const top = [...markets].sort((a, b) => {
    const va = Number(tickers[b.symbol]?.quoteVolume24h ?? b.quoteVolume24h ?? 0);
    const vb = Number(tickers[a.symbol]?.quoteVolume24h ?? a.quoteVolume24h ?? 0);
    return va - vb;
  }).slice(0, 6);

  return (
    <div className="home-hero-card">
      <div className="home-card-head">
        <span>{t("home.topMarkets")}</span>
        <span className={`status ${status === "open" ? "open" : status === "connecting" ? "connecting" : "closed"}`}>
          <span className="dot" />
          {status === "open" ? t("common.live") : status === "connecting" ? t("common.connecting") : t("common.offline")}
        </span>
      </div>
      <div className="home-market-list">
        {top.length === 0 ? <div className="empty">{t("home.loadingMarkets")}</div> : top.map((market) => {
          const ticker = tickers[market.symbol];
          const price = ticker?.last || market.lastPrice;
          return (
            <Link key={market.symbol} to={`/price/${market.symbol}`} className="home-market-row">
              <Sparkline values={sparklines?.[market.symbol] ?? []} width={56} height={20} />
              <div>
                <strong>{prettySymbol(market.symbol)}</strong>
                <span className="muted small">{market.baseAsset}/{market.quoteAsset}</span>
              </div>
              <div className="home-market-price">
                <span className="mono">{price ? fmtPrice(price, market.pricePrecision) : "—"}</span>
                <span className="muted small">{(ticker?.quoteVolume24h || market.quoteVolume24h) ? fmtVolume(ticker?.quoteVolume24h || market.quoteVolume24h || "") : "—"} vol</span>
              </div>
            </Link>
          );
        })}
      </div>
      <Link to="/markets" className="home-card-footer">{t("home.viewAll")}</Link>
    </div>
  );
}
