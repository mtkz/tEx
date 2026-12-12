'use client';
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../../shared/api/client";
import type { Market } from "../../shared/api/types";
import { MARKET_WS_URL } from "../../shared/config";
import { useMarket } from "../../features/markets/useMarket";
import { useI18n } from "../../shared/i18n";
import { fmtPrice, fmtVolume, prettySymbol } from "../../shared/format";
import { LineChart } from "../../components/LineChart";
import { SkeletonRows, SkeletonLines } from "../../components/ui";

export function PricePage() {
  const { t } = useI18n();
  const params = useParams();
  const symbol = (params.symbol ?? "").toUpperCase();
  const [pickedInterval, setPickedInterval] = useState<string | null>(null);

  const marketsQuery = useQuery<Market[]>({ queryKey: ["markets"], queryFn: () => apiFetch<Market[]>("/api/v1/markets") });
  const marketData = useMarket(MARKET_WS_URL, pickedInterval, symbol);
  const instrument = marketsQuery.data?.find((m) => m.symbol === symbol);
  const ticker = marketData.tickers[symbol];

  const intervals = marketData.supported.length > 0 ? marketData.supported : ["1m", "5m", "15m", "1h", "1d"];
  const interval = marketData.interval !== "" ? marketData.interval : (intervals[0] ?? "");
  const candles = interval ? (marketData.candles[`${symbol}|${interval}`] ?? []) : [];
  const values = useMemo(() => candles.map((c) => Number(c.close)).filter((n) => Number.isFinite(n)), [candles]);

  const last = ticker?.last ?? instrument?.lastPrice ?? null;
  const pricePrecision = instrument?.pricePrecision;
  const vol = ticker?.quoteVolume24h ?? instrument?.quoteVolume24h ?? null;
  const baseVol = ticker?.volume24h ?? instrument?.volume24h ?? null;
  const change = instrument?.change24h ?? null;
  const hi = values.length ? Math.max(...values) : null;
  const lo = values.length ? Math.min(...values) : null;

  const up = change ? Number(change) >= 0 : (values.length > 1 ? values[values.length - 1] >= values[0] : true);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link to="/" className="hover:text-text">{t("nav.home")}</Link>
        <span>/</span>
        <Link to="/markets" className="hover:text-text">{t("nav.markets")}</Link>
        <span>/</span>
        <span className="text-text">{prettySymbol(symbol)}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-2xl border border-line bg-panel p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">{prettySymbol(symbol)}</h1>
              <p className="mt-1 text-sm text-muted">{instrument ? `${instrument.baseAsset} / ${instrument.quoteAsset} · spot` : symbol}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold mono">{last ? fmtPrice(last, pricePrecision) : "–"}</div>
              <div className={`text-sm mono ${up ? "text-up" : "text-down"}`}>
                {change ? `${Number(change) > 0 ? "+" : ""}${fmtPrice(change, pricePrecision)}` : "–"}
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-3 flex flex-wrap gap-2">
              {intervals.map((it) => (
                <button
                  key={it}
                  type="button"
                  onClick={() => setPickedInterval(it)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition ${it === interval ? "bg-accent text-white" : "bg-panel-2 text-muted hover:text-text"}`}
                >
                  {it}
                </button>
              ))}
            </div>
            <div className="overflow-hidden rounded-xl bg-bg-soft">
              <LineChart values={values} width={760} height={260} className="w-full" />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label={t("markets.volume24h")} value={vol ? fmtVolume(vol) : "–"} />
            <Stat label={t("price.baseVolume")} value={baseVol ? fmtVolume(baseVol) : "–"} />
            <Stat label={t("price.high")} value={hi ? fmtPrice(String(hi), pricePrecision) : "–"} />
            <Stat label={t("price.low")} value={lo ? fmtPrice(String(lo), pricePrecision) : "–"} />
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="text-sm font-semibold">{t("home.topMarkets")}</h2>
            <div className="mt-3 space-y-2">
              {marketsQuery.isLoading ? <SkeletonRows rows={6} cols={2} /> : (marketsQuery.data ?? []).slice(0, 8).map((m) => (
                <Link key={m.symbol} to={`/price/${m.symbol}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-panel-2">
                  <span className="text-sm font-medium">{prettySymbol(m.symbol)}</span>
                  <span className="mono text-xs text-muted">{m.lastPrice ? fmtPrice(m.lastPrice, m.pricePrecision) : "–"}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="text-sm font-semibold">Trade</h2>
            <p className="mt-2 text-xs text-muted">Open the order book and place orders for this pair.</p>
            <Link to={`/trade/${symbol}`} className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
              {t("markets.trade")} {prettySymbol(symbol)}
            </Link>
          </div>

          <div className="rounded-2xl border border-line bg-panel p-5 text-xs text-muted">
            <p className="font-semibold text-text">{instrument?.baseAsset}</p>
            <p className="mt-2 leading-relaxed">
              {instrument ? `${instrument.baseAsset} is traded against ${instrument.quoteAsset} on tEx. Prices and candle data come from the live market feed.` : <SkeletonLines count={2} />}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-bg-soft p-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 mono text-sm font-semibold">{value}</div>
    </div>
  );
}
