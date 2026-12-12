'use client';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { apiFetch, errorMessage } from "../../shared/api/client";
import type { Balance, InternalBook, Market, Order, Paged, TradeRecord } from "../../shared/api/types";
import { useAuth } from "../../features/auth/useAuth";
import { FALLBACK_INTERVALS, MARKET_WS_URL } from "../../shared/config";
import { useMarket } from "../../features/markets/useMarket";
import { TradeHeader } from "./widgets/TradeHeader";
import { TradingViewChart } from "../../components/TradingViewChart";
import { useI18n } from "../../shared/i18n";
import { TradeChartPanel } from "./widgets/TradeChartPanel";
import { ExternalBookPanel } from "./widgets/ExternalBookPanel";
import { ExternalTradesPanel } from "./widgets/ExternalTradesPanel";
import { InternalBookPanel } from "./widgets/InternalBookPanel";
import { OrderPanel } from "./widgets/OrderPanel";
import { OpenOrdersPanel } from "./widgets/OpenOrdersPanel";
import { MyTradesPanel } from "./widgets/MyTradesPanel";

export function TradePage() {
  const { t } = useI18n();
  const params = useParams();
  const symbol = (params.symbol ?? "").toUpperCase();
  const { status } = useAuth();
  const authenticated = status === "authenticated";
  const queryClient = useQueryClient();
  const [pickedInterval, setPickedInterval] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const marketData = useMarket(MARKET_WS_URL, pickedInterval, symbol);
  const ticker = marketData.tickers[symbol];
  const externalBook = marketData.books[symbol];
  const externalTrades = marketData.trades[symbol] ?? [];

  const marketsQuery = useQuery({ queryKey: ["markets"], queryFn: () => apiFetch<Market[]>("/api/v1/markets") });
  const instrument = marketsQuery.data?.find((item) => item.symbol === symbol);

  const balancesQuery = useQuery({ queryKey: ["balances"], queryFn: () => apiFetch<Balance[]>("/api/v1/wallet/balances"), enabled: authenticated });
  const bookQuery = useQuery({ queryKey: ["book", symbol], queryFn: () => apiFetch<InternalBook>(`/api/v1/orderbook/${symbol}?depth=15`), refetchInterval: 1500, retry: 0 });
  const openOrdersQuery = useQuery({ queryKey: ["orders", "open", symbol], queryFn: () => apiFetch<Paged<Order>>(`/api/v1/orders/open?symbol=${encodeURIComponent(symbol)}&pageSize=50`), enabled: authenticated, refetchInterval: 5000 });
  const tradesQuery = useQuery({ queryKey: ["trades", symbol], queryFn: () => apiFetch<Paged<TradeRecord>>(`/api/v1/trades/my?symbol=${encodeURIComponent(symbol)}&pageSize=25`), enabled: authenticated, refetchInterval: 5000 });

  const intervals = marketData.supported.length > 0 ? marketData.supported : FALLBACK_INTERVALS;
  const interval = marketData.interval !== "" ? marketData.interval : (intervals[0] ?? "");
  const candles = interval ? (marketData.candles[`${symbol}|${interval}`] ?? []) : [];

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

  const internalBook = bookQuery.data
    ? { symbol: bookQuery.data.symbol, time: bookQuery.data.updatedAt, bids: bookQuery.data.bids, asks: bookQuery.data.asks }
    : undefined;

  return (
    <div className="stack trade-page">
      {notice ? <div className="alert ok">{notice}</div> : null}
      {marketsQuery.isError ? <div className="alert error">The instrument catalog is not reachable.</div> : null}
      {marketsQuery.isSuccess && !instrument ? <div className="alert error">{symbol} is not in the tEx instrument catalog.</div> : null}

      <TradeHeader symbol={symbol} market={instrument} ticker={ticker} marketStatus={marketData.status} provider={marketData.provider} pricePrecision={instrument?.pricePrecision} />

      <div className="trade-grid">
        <TradeChartPanel symbol={symbol} intervals={intervals} interval={interval} candles={candles} pricePrecision={instrument?.pricePrecision} onIntervalChange={setPickedInterval} />
        <ExternalBookPanel book={externalBook} pricePrecision={instrument?.pricePrecision} quantityPrecision={instrument?.quantityPrecision} />
        <ExternalTradesPanel trades={externalTrades} provider={marketData.provider} pricePrecision={instrument?.pricePrecision} quantityPrecision={instrument?.quantityPrecision} loading={marketData.status !== "open" || !marketData.trades[symbol]} />
      </div>

      <section className="panel chart-panel">
        <div className="panel-head">
          <h2>{t("trade.tradingView")} <span className="muted small">{t("trade.tradingViewHint")}</span></h2>
        </div>
        <TradingViewChart symbol={symbol} />
      </section>

      {instrument ? (
        <section className="panel">
          <div className="panel-head">
            <h2>{t("trade.aboutCoin")} · {instrument.baseAsset}</h2>
          </div>
          {instrument.description ? <p className="muted">{instrument.description}</p> : null}
          <div className="coin-links">
            {instrument.websiteUrl ? <a href={instrument.websiteUrl} target="_blank" rel="noreferrer">{t("trade.website")}</a> : null}
            {instrument.whitepaperUrl ? <a href={instrument.whitepaperUrl} target="_blank" rel="noreferrer">{t("trade.whitepaper")}</a> : null}
            {instrument.explorerUrl ? <a href={instrument.explorerUrl} target="_blank" rel="noreferrer">{t("trade.explorer")}</a> : null}
            {instrument.twitterUrl ? <a href={instrument.twitterUrl} target="_blank" rel="noreferrer">{t("trade.twitter")}</a> : null}
          </div>
        </section>
      ) : null}

      <div className="trade-grid two">
        <InternalBookPanel sequence={bookQuery.data?.sequence} reachable={!bookQuery.isError} pricePrecision={instrument?.pricePrecision} quantityPrecision={instrument?.quantityPrecision} book={internalBook} />
        {instrument ? (
          <OrderPanel market={instrument} ticker={ticker} quoteBalance={quoteBalance} baseBalance={baseBalance} authenticated={authenticated} onSubmitted={(order) => { setNotice(`Order ${order.status} · ${order.side} ${order.quantity} ${instrument.baseAsset}`); refreshPrivate(); }} />
        ) : (
          <section className="panel"><div className="empty">This pair cannot be traded.</div></section>
        )}
      </div>

      <OpenOrdersPanel symbol={symbol} authenticated={authenticated} loading={openOrdersQuery.isLoading} orders={openOrdersQuery.data?.items ?? []} markets={marketsQuery.data} cancellingId={cancelling} cancelError={cancelError} onCancel={cancelOrder} />
      <MyTradesPanel symbol={symbol} authenticated={authenticated} loading={tradesQuery.isLoading} trades={tradesQuery.data?.items ?? []} markets={marketsQuery.data} total={tradesQuery.data?.total} />
    </div>
  );
}
