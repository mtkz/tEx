'use client';
export type Level = { price: string; quantity: string };

export type Ticker = {
  symbol: string;
  last: string;
  bid: string;
  ask: string;
  volume24h: string;
  quoteVolume24h: string;
  time: string;
};

export type Trade = {
  id: string;
  symbol: string;
  price: string;
  quantity: string;
  side: "buy" | "sell";
  time: string;
};

export type Candle = {
  symbol: string;
  interval: string;
  openTime: string;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  closed: boolean;
};

export type OrderBook = {
  symbol: string;
  time: string;
  bids: Level[];
  asks: Level[];
};

/** What we ask the socket for. Empty lists mean "everything". */
export type Subscribe = {
  type: "subscribe";
  pairs?: string[];
  intervals?: string[];
};

export type Hello = {
  type: "hello";
  provider?: string;
  pairs?: string[];
  /** Timeframes the collector is using now. */
  intervals?: string[];
  /** Every timeframe the venue can serve. */
  supportedIntervals?: string[];
};

export type Subscribed = {
  type: "subscribed";
  pairs?: string[];
  intervals?: string[];
};

export type ErrorFrame = {
  type: "error";
  error?: string;
};

export type Batch = {
  type: "batch";
  provider?: string;
  fetchedAt?: string;
  tickers?: Ticker[];
  orderBooks?: OrderBook[];
  trades?: Trade[];
  candles?: Candle[];
};

export type Message = Hello | Subscribed | ErrorFrame | Batch;
