'use client';
import { useEffect, useRef, useState } from "react";
import type { Candle, Message, OrderBook, Ticker, Trade } from "../../shared/types";

export type Status = "connecting" | "open" | "closed";

export type Subscription = {
  pairs: string[];
  intervals: string[];
};

export type MarketState = {
  status: Status;
  error: string | null;
  provider: string | null;
  pairs: string[] | null;
  /** Timeframes the collector is using now. */
  collected: string[];
  /** Every timeframe the venue can serve. */
  supported: string[];
  /** Timeframe the chart is listening to. */
  interval: string;
  subscribed: Subscription | null;
  tickers: Record<string, Ticker>;
  books: Record<string, OrderBook>;
  trades: Record<string, Trade[]>;
  candles: Record<string, Candle[]>;
  lastUpdate: string | null;
};

const MAX_TRADES = 40;
const MAX_CANDLES = 500;

const initialState: MarketState = {
  status: "connecting",
  error: null,
  provider: null,
  pairs: null,
  collected: [],
  supported: [],
  interval: "",
  subscribed: null,
  tickers: {},
  books: {},
  trades: {},
  candles: {},
  lastUpdate: null,
};

function applyBatch(state: MarketState, msg: Message): MarketState {
  if (msg.type === "hello") {
    return {
      ...state,
      provider: msg.provider ?? null,
      pairs: msg.pairs && msg.pairs.length > 0 ? msg.pairs : null,
      collected: msg.intervals ?? [],
      supported: msg.supportedIntervals ?? [],
    };
  }
  if (msg.type === "subscribed") {
    return {
      ...state,
      subscribed: { pairs: msg.pairs ?? [], intervals: msg.intervals ?? [] },
    };
  }
  if (msg.type === "error") {
    return { ...state, error: msg.error ?? "socket error" };
  }
  if (msg.type !== "batch") return state;

  const tickers = { ...state.tickers };
  for (const ticker of msg.tickers ?? []) tickers[ticker.symbol] = ticker;

  const books = { ...state.books };
  for (const book of msg.orderBooks ?? []) books[book.symbol] = book;

  const trades = { ...state.trades };
  for (const trade of msg.trades ?? []) {
    const list = trades[trade.symbol] ?? [];
    trades[trade.symbol] = [trade, ...list.filter((t) => t.id !== trade.id)].slice(0, MAX_TRADES);
  }

  const candles = { ...state.candles };
  for (const candle of msg.candles ?? []) {
    const key = `${candle.symbol}|${candle.interval}`;
    const byTime = new Map((candles[key] ?? []).map((c) => [c.openTime, c]));
    byTime.set(candle.openTime, candle);
    candles[key] = [...byTime.values()]
      .sort((a, b) => a.openTime.localeCompare(b.openTime))
      .slice(-MAX_CANDLES);
  }

  return {
    ...state,
    status: "open",
    provider: msg.provider ?? state.provider,
    tickers,
    books,
    trades,
    candles,
    lastUpdate: msg.fetchedAt ?? state.lastUpdate,
  };
}

/**
 * Opens one socket and tells the hub which timeframe to listen to.
 * `pickedInterval` wins; without it the first collected timeframe is used.
 */
export function useMarket(url: string, pickedInterval: string | null, pair: string | null = null): MarketState {
  const [state, setState] = useState<MarketState>(initialState);
  const socketRef = useRef<WebSocket | null>(null);

  const interval = pickedInterval && pickedInterval !== "" ? pickedInterval : (state.collected[0] ?? "");
  const intervalRef = useRef(interval);
  intervalRef.current = interval;
  const pairRef = useRef(pair);
  pairRef.current = pair;

  useEffect(() => {
    let disposed = false;
    let socket: WebSocket | null = null;
    let retry: number | undefined;

    const subscribe = (target: WebSocket | null, timeframe: string) => {
      if (!target || target.readyState !== WebSocket.OPEN) return;
      target.send(JSON.stringify({
        type: "subscribe",
        pairs: pairRef.current ? [pairRef.current] : [],
        intervals: timeframe ? [timeframe] : [],
      }));
    };

    const connect = () => {
      if (disposed) return;
      setState((s) => ({ ...s, status: "connecting" }));
      try {
        socket = new WebSocket(url);
      } catch (err) {
        setState((s) => ({ ...s, status: "closed", error: String(err) }));
        retry = window.setTimeout(connect, 2000);
        return;
      }
      socketRef.current = socket;

      socket.onopen = () => {
        setState((s) => ({ ...s, status: "open", error: null }));
        subscribe(socket, intervalRef.current);
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as Message;
          setState((s) => applyBatch(s, msg));
        } catch {
          // Ignore frames that are not JSON.
        }
      };

      socket.onerror = () => {
        setState((s) => ({ ...s, error: `Cannot reach ${url}` }));
      };

      socket.onclose = () => {
        if (socketRef.current === socket) socketRef.current = null;
        if (disposed) return;
        setState((s) => ({ ...s, status: "closed" }));
        retry = window.setTimeout(connect, 2000);
      };
    };

    connect();

    return () => {
      disposed = true;
      window.clearTimeout(retry);
      socketRef.current = null;
      socket?.close();
    };
  }, [url]);

  // A new timeframe or pair is one subscribe frame; the socket stays open.
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify({
      type: "subscribe",
      pairs: pairRef.current ? [pairRef.current] : [],
      intervals: interval ? [interval] : [],
    }));
  }, [interval, pair]);

  return { ...state, interval: interval === "" ? "" : interval };
}
