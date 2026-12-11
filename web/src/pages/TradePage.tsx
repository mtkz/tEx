import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch, errorMessage } from "../api/client";
import type { Balance, InternalBook, Market, Order, Paged, TradeRecord } from "../api/types";
import { OrderForm } from "../components/OrderForm";
import { OrdersTable } from "../components/OrdersTable";
import { TradesTable } from "../components/TradesTable";
import { useAuth } from "../auth/AuthContext";
import { FALLBACK_INTERVALS, MARKET_WS_URL } from "../config";
import { fmtClock, fmtPrice, fmtVolume, prettySymbol } from "../format";
import { useMarket } from "../useMarket";
import { CandleChart } from "../components/CandleChart";
import { OrderBook } from "../components/OrderBook";
import { TradeTape } from "../components/TradeTape";

export function TradePage() {
  const params = useParams();
  const symbol = (params.symbol ?? "").toUpperCase();
  const { status } = useAuth();
  const authenticated = status === "authenticated";
  const queryClient = useQueryClient();
  const [pickedInterval, setPickedInterval] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const market = useMarket(MARKET_WS_URL, pickedInterval, symbol);
  const ticker = market.tickers[symbol];
  const externalBook = market.books[symbol];
  const externalTrades = market.trades[symbol] ?? [];

  const marketsQuery = useQuery({
    queryKey: ["markets"],
    queryFn: () => apiFetch<Market[]>("/api/v1/markets"),
  });
  const instrument = marketsQuery.data?.find((item) => item.symbol === symbol);

  const balancesQuery = useQuery({
    queryKey: ["balances"],
    queryFn: () => apiFetch<Balance[]>("/api/v1/wallet/balances"),
    enabled: authenticated,
  });

  const bookQuery = useQuery({
    queryKey: ["book", symbol],
    queryFn: () => apiFetch<InternalBook>(`/api/v1/orderbook/${symbol}?depth=15`),
    refetchInterval: 1500,
    retry: 0,
  });

  const openOrdersQuery = useQuery({
    queryKey: ["orders", "open", symbol],
    queryFn: () => apiFetch<Paged<Order>>(`/api/v1/orders/open?symbol=${encodeURIComponent(symbol)}&pageSize=50`),
    enabled: authenticated,
    refetchInterval: 5000,
  });

  const tradesQuery = useQuery({
    queryKey: ["trades", symbol],
    queryFn: () => apiFetch<Paged<TradeRecord>>(`/api/v1/trades/my?symbol=${encodeURIComponent(symbol)}&pageSize=25`),
    enabled: authenticated,
    refetchInterval: 5000,
  });

  const intervals = market.supported.length > 0 ? market.supported : FALLBACK_INTERVALS;
  const interval = market.interval !== "" ? market.interval : (intervals[0] ?? "");
  const candles = interval ? (market.candles[`${symbol}|${interval}`] ?? []) : [];

  const quoteBalance = balancesQuery.data?.find((item) => item.asset === instrument?.quoteAsset);
  const baseBalance = balancesQuery.data?.find((item) => item.asset === instrument?.baseAsset);

  const refreshPrivate = () => {
    queryClient.invalidateQueries({ queryKey: ["orders"] });
    queryClient.invalidateQueries({ queryKey: ["balances"] });
    queryClient.invalidateQueries({ queryKey: ["trades"] });
    queryClient.invalidateQueries({ queryKey: ["ledger"] });
    queryClient.invalidateQueries({ queryKey: ["book"] });
  };

  const cancelOrder = async (id: string) => {
    setCancelling(id);
    setCancelError(null);
    try {
      await apiFetch<Order>(`/api/v1/orders/${id}`, { method: "DELETE" });
      refreshPrivate();
    } catch (err) {
      setCancelError(errorMessage(err));
    } finally {
      setCancelling(null);
    }
  };

  const internalBook = useMemo(() => {
    const book = bookQuery.data;
    if (!book) return undefined;
    return { symbol: book.symbol, time: book.updatedAt, bids: book.bids, asks: book.asks };
  }, [bookQuery.data]);

  const stats = useMemo(() => {
    const last = ticker?.last ?? instrument?.lastPrice ?? null;
    return {
      last,
      bid: ticker?.bid ?? null,
      ask: ticker?.ask ?? null,
      volume: ticker?.volume24h ?? instrument?.volume24h ?? null,
      quoteVolume: ticker?.quoteVolume24h ?? instrument?.quoteVolume24h ?? null,
    };
  }, [ticker, instrument]);

  return (
    <div className="stack trade-page">
      <header className="pair-head">
        <div className="pair-title">
          <h1>{prettySymbol(symbol)}</h1>
          <span className="muted">spot · internal matching</span>
        </div>
        <div className="pair-price">
          <span className="price mono">{stats.last ? fmtPrice(stats.last) : "–"}</span>
          <span className={`status ${market.status === "open" ? "open" : market.status === "connecting" ? "connecting" : "closed"}`}>
            <span className="dot" />
            external {market.provider ?? "market"} {market.status === "open" ? "live" : market.status}
          </span>
        </div>
        <dl className="stats">
          <div>
            <dt>24h volume</dt>
            <dd>{fmtVolume(stats.volume)}</dd>
          </div>
          <div>
            <dt>24h quote</dt>
            <dd>{fmtVolume(stats.quoteVolume)}</dd>
          </div>
          <div>
            <dt>external bid</dt>
            <dd className="bid">{stats.bid ? fmtPrice(stats.bid) : "–"}</dd>
          </div>
          <div>
            <dt>external ask</dt>
            <dd className="ask">{stats.ask ? fmtPrice(stats.ask) : "–"}</dd>
          </div>
          <div>
            <dt>trading</dt>
            <dd>{instrument ? (instrument.tradingEnabled ? "open" : instrument.status) : "…"}</dd>
          </div>
        </dl>
      </header>

      {notice ? <div className="alert ok">{notice}</div> : null}
      {marketsQuery.isError ? <div className="alert error">The instrument catalog is not reachable.</div> : null}
      {marketsQuery.isSuccess && !instrument ? (
        <div className="alert error">{symbol} is not in the tEx instrument catalog.</div>
      ) : null}

      <div className="trade-grid">
        <section className="panel chart-panel">
          <div className="panel-head">
            <h2>
              {prettySymbol(symbol)} chart <span className="muted small">external market data</span>
            </h2>
            <div className="tabs">
              {intervals.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={item === interval ? "tab active" : "tab"}
                  onClick={() => setPickedInterval(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <CandleChart candles={candles} interval={interval} />
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>External Market Order Book</h2>
            <span className="muted small">{externalBook ? fmtClock(externalBook.time) : ""}</span>
          </div>
          <OrderBook book={externalBook} />
          <p className="muted tiny">Bybit public book. It is reference data and never fills tEx orders.</p>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Recent External Trades</h2>
            <span className="muted small">{market.provider ?? ""}</span>
          </div>
          <TradeTape trades={externalTrades} />
        </section>
      </div>

      <div className="trade-grid two">
        <section className="panel">
          <div className="panel-head">
            <h2>tEx Internal Order Book</h2>
            <span className="muted small">sequence {bookQuery.data?.sequence ?? "–"}</span>
          </div>
          {bookQuery.isError ? (
            <div className="empty">The matching engine is not reachable.</div>
          ) : (
            <OrderBook book={internalBook} />
          )}
          <p className="muted tiny">Only tEx user orders appear here. These orders fill your trades.</p>
        </section>

        <section className="panel order-panel">
          <div className="panel-head">
            <h2>Place an order</h2>
            <span className="muted small">
              {instrument ? `min ${instrument.minNotional} ${instrument.quoteAsset}` : ""}
            </span>
          </div>
          {instrument ? (
            <div className="order-forms">
              <OrderForm
                side="BUY"
                market={instrument}
                ticker={ticker}
                balance={quoteBalance}
                authenticated={authenticated}
                onSubmitted={(order) => {
                  setNotice(`Order ${order.status} · ${order.side} ${order.quantity} ${instrument.baseAsset}`);
                  refreshPrivate();
                }}
              />
              <OrderForm
                side="SELL"
                market={instrument}
                ticker={ticker}
                balance={baseBalance}
                authenticated={authenticated}
                onSubmitted={(order) => {
                  setNotice(`Order ${order.status} · ${order.side} ${order.quantity} ${instrument.baseAsset}`);
                  refreshPrivate();
                }}
              />
            </div>
          ) : (
            <div className="empty">This pair cannot be traded.</div>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Open orders · {prettySymbol(symbol)}</h2>
          <Link className="muted small" to="/orders">
            All orders
          </Link>
        </div>
        {!authenticated ? (
          <div className="empty">
            <Link to={`/login?next=${encodeURIComponent(`/trade/${symbol}`)}`}>Log in</Link> to see and cancel your orders.
          </div>
        ) : openOrdersQuery.isLoading ? (
          <div className="empty">Loading your orders…</div>
        ) : (
          <OrdersTable
            orders={openOrdersQuery.data?.items ?? []}
            onCancel={cancelOrder}
            cancellingId={cancelling}
          />
        )}
        {cancelError ? <div className="alert error">{cancelError}</div> : null}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>My trades · {prettySymbol(symbol)}</h2>
          <span className="muted small">{tradesQuery.data ? `${tradesQuery.data.total} executions` : ""}</span>
        </div>
        {!authenticated ? (
          <div className="empty">Log in to see your executions.</div>
        ) : (
          <TradesTable trades={tradesQuery.data?.items ?? []} />
        )}
      </section>
    </div>
  );
}
