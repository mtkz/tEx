'use client';
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { apiFetch } from "../../shared/api/client";
import type { Market } from "../../shared/api/types";
import { MARKET_WS_URL } from "../../shared/config";
import { useMarket } from "./useMarket";
import { useI18n } from "../../shared/i18n";
import { PageHeader } from "../../components/PageHeader";
import { MarketsTable } from "./MarketsTable";

type SortKey = "volume" | "price" | "symbol";

export function MarketsPage() {
  const query = useQuery({
    queryKey: ["markets"],
    queryFn: () => apiFetch<Market[]>("/api/v1/markets"),
    refetchInterval: 5000,
  });
  const live = useMarket(MARKET_WS_URL, null);
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [quote, setQuote] = useState("ALL");
  const [sort, setSort] = useState<SortKey>("volume");

  const quotes = useMemo(
    () => [...new Set((query.data ?? []).map((market) => market.quoteAsset))].sort(),
    [query.data],
  );

  const rows = useMemo(() => {
    const list = (query.data ?? []).map((market) => {
      const ticker = live.tickers[market.symbol];
      return {
        ...market,
        price: ticker?.last || market.lastPrice,
        volume: ticker?.quoteVolume24h || market.quoteVolume24h,
      };
    });
    const needle = search.trim().toUpperCase();
    const filtered = list.filter(
      (market) =>
        (quote === "ALL" || market.quoteAsset === quote) &&
        (needle === "" || market.symbol.includes(needle) || market.baseAsset.includes(needle)),
    );
    return filtered.sort((a, b) => {
      if (sort === "symbol") return a.symbol.localeCompare(b.symbol);
      if (sort === "price") return Number(b.price ?? 0) - Number(a.price ?? 0);
      return Number(b.volume ?? 0) - Number(a.volume ?? 0);
    });
  }, [query.data, live.tickers, search, quote, sort]);

  const interval = live.interval || (live.collected[0] ?? "");
  const sparklines = useMemo(() => {
    const result: Record<string, number[]> = {};
    for (const market of query.data ?? []) {
      const candles = live.candles[`${market.symbol}|${interval}`] ?? [];
      result[market.symbol] = candles.slice(-24).map((candle) => Number(candle.close));
    }
    return result;
  }, [query.data, live.candles, interval]);

  return (
    <div className="stack">
      <PageHeader title={t("markets.title")} subtitle={t("markets.subtitle")} right={<span className={`status ${live.status === "open" ? "open" : live.status === "connecting" ? "connecting" : "closed"}`}><span className="dot" />{live.status === "open" ? t("markets.feedLive") : live.status === "connecting" ? t("markets.feedConnecting") : t("markets.feedOffline")}</span>} />

      <div className="toolbar">
        <input
          className="search"
          type="search"
          placeholder={t("markets.search")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search pairs"
        />
        <select value={quote} onChange={(event) => setQuote(event.target.value)} aria-label="Filter by quote asset">
          <option value="ALL">{t("markets.allQuotes")}</option>
          {quotes.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} aria-label="Sort markets">
          <option value="volume">{t("markets.sortVolume")}</option>
          <option value="price">{t("markets.sortPrice")}</option>
          <option value="symbol">{t("markets.sortSymbol")}</option>
        </select>
      </div>

      {query.isError ? <div className="alert error">{t("markets.unavailable")}</div> : null}

      <div className="panel">
        <MarketsTable rows={rows} loading={query.isLoading} emptyLabel={t("markets.noMatch")} sparklines={sparklines} />
      </div>
      <p className="muted small">
        {t("markets.change24h")}
      </p>
    </div>
  );
}
