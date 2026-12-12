'use client';
import { Link } from "react-router-dom";
import type { Market } from "../../../shared/api/types";
import type { Ticker } from "../../../shared/types";
import { fmtPrice, fmtVolume, prettySymbol } from "../../../shared/format";
import { useI18n } from "../../../shared/i18n";

type Props = {
  symbol: string;
  market: Market | undefined;
  ticker?: Ticker;
  marketStatus: "connecting" | "open" | "closed";
  provider: string | null;
  pricePrecision?: number;
};

export function TradeHeader({ symbol, market, ticker, marketStatus, provider, pricePrecision }: Props) {
  const { t } = useI18n();
  const last = ticker?.last ?? market?.lastPrice ?? null;
  const change = market?.change24h ?? null;
  const up = change ? Number(change) >= 0 : true;
  const stats = {
    bid: ticker?.bid ?? null,
    ask: ticker?.ask ?? null,
    volume: ticker?.volume24h ?? market?.volume24h ?? null,
    quoteVolume: ticker?.quoteVolume24h ?? market?.quoteVolume24h ?? null,
  };
  const pp = pricePrecision ?? market?.pricePrecision;

  return (
    <header className="overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-panel-2 to-panel p-5 shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15 text-lg font-bold text-accent">
            {market?.baseAsset?.slice(0, 3) ?? symbol.slice(0, 3)}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{prettySymbol(symbol)}</h1>
            <p className="text-xs text-muted">{market ? `${market.baseAsset} / ${market.quoteAsset} · spot · internal matching` : symbol}</p>
          </div>
          <span className={`status ${marketStatus === "open" ? "open" : marketStatus === "connecting" ? "connecting" : "closed"}`}>
            <span className="dot" />
            {provider ?? "market"} {marketStatus === "open" ? t("common.live") : marketStatus}
          </span>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold mono leading-none">{last ? fmtPrice(last, pp) : "–"}</div>
          <div className={`mt-1 text-sm mono ${up ? "text-up" : "text-down"}`}>
            {change ? `${Number(change) > 0 ? "+" : ""}${fmtPrice(change, pp)}` : "–"}
          </div>
          <Link to={`/price/${symbol}`} className="mt-2 inline-block text-xs text-muted hover:text-text">{t("trade.viewDetails")} →</Link>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Stat label={t("trade.volume24h")} value={fmtVolume(stats.volume)} />
        <Stat label={t("trade.value24h")} value={fmtVolume(stats.quoteVolume)} />
        <Stat label={t("trade.externalBid")} value={stats.bid ? fmtPrice(stats.bid, pp) : "–"} accent="bid" />
        <Stat label={t("trade.externalAsk")} value={stats.ask ? fmtPrice(stats.ask, pp) : "–"} accent="ask" />
        <Stat label={t("trade.trading")} value={market ? (market.tradingEnabled ? "open" : market.status) : "…"} />
      </dl>
    </header>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: "bid" | "ask" }) {
  return (
    <div className="rounded-xl bg-bg-soft/60 p-2.5">
      <dt className="text-[10px] uppercase tracking-wider text-muted">{label}</dt>
      <dd className={`mt-0.5 mono text-sm font-semibold ${accent === "bid" ? "text-up" : accent === "ask" ? "text-down" : ""}`}>{value}</dd>
    </div>
  );
}
