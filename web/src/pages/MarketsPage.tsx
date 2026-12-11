import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client";
import type { Market } from "../api/types";
import { MARKET_WS_URL } from "../config";
import { fmtPrice, fmtVolume, prettySymbol } from "../format";
import { useMarket } from "../useMarket";

type SortKey = "volume" | "price" | "symbol";

export function MarketsPage() {
  const query = useQuery({
    queryKey: ["markets"],
    queryFn: () => apiFetch<Market[]>("/api/v1/markets"),
    refetchInterval: 5000,
  });
  const live = useMarket(MARKET_WS_URL, null);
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

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h1>Markets</h1>
          <p className="muted">External market prices from the collector. Trading runs on the tEx internal book.</p>
        </div>
        <span className={`status ${live.status === "open" ? "open" : live.status === "connecting" ? "connecting" : "closed"}`}>
          <span className="dot" />
          {live.status === "open" ? "market feed live" : live.status === "connecting" ? "connecting…" : "market feed offline"}
        </span>
      </header>

      <div className="toolbar">
        <input
          className="search"
          type="search"
          placeholder="Search pair, for example BTC"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search pairs"
        />
        <select value={quote} onChange={(event) => setQuote(event.target.value)} aria-label="Filter by quote asset">
          <option value="ALL">All quotes</option>
          {quotes.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} aria-label="Sort markets">
          <option value="volume">Sort by volume</option>
          <option value="price">Sort by price</option>
          <option value="symbol">Sort by pair</option>
        </select>
      </div>

      {query.isError ? <div className="alert error">Markets are not available. Is the trading service running?</div> : null}

      <div className="panel">
        {query.isLoading ? (
          <div className="empty">Loading markets…</div>
        ) : rows.length === 0 ? (
          <div className="empty">No trading pairs match this filter.</div>
        ) : (
          <table className="table markets-table">
            <thead>
              <tr>
                <th>Pair</th>
                <th className="right">Last price</th>
                <th className="right">24h change</th>
                <th className="right">24h volume</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((market) => (
                <tr key={market.symbol}>
                  <td>
                    <Link className="pair-cell" to={`/trade/${market.symbol}`}>
                      <strong>{prettySymbol(market.symbol)}</strong>
                      <span className="muted small">{market.symbol}</span>
                    </Link>
                  </td>
                  <td className="right mono">{fmtPrice(market.price)}</td>
                  <td className="right mono muted">{market.change24h ? fmtPrice(market.change24h) : "–"}</td>
                  <td className="right mono">{fmtVolume(market.volume)}</td>
                  <td>
                    <span className={market.tradingEnabled ? "badge up" : "badge"}>{market.tradingEnabled ? "tradable" : market.status}</span>
                  </td>
                  <td className="right">
                    <Link className="btn ghost small" to={`/trade/${market.symbol}`}>
                      Trade
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="muted small">
        24h change is not part of the collector ticker today, so it stays empty. Prices update from the live market socket.
      </p>
    </div>
  );
}
