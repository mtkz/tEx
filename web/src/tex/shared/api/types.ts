'use client';
export type SessionUser = { id: string; email: string; status: string; createdAt: string };

export type Session = {
  accessToken: string;
  expiresAt: string;
  expiresInSeconds: number;
  user: SessionUser;
};

export type Market = {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  status: string;
  tradingEnabled: boolean;
  pricePrecision: number;
  quantityPrecision: number;
  minQuantity: string;
  maxQuantity: string;
  minNotional: string;
  lastPrice: string | null;
  volume24h: string | null;
  quoteVolume24h: string | null;
  change24h: string | null;
  marketTime: string | null;
  description?: string | null;
  websiteUrl?: string | null;
  whitepaperUrl?: string | null;
  explorerUrl?: string | null;
  twitterUrl?: string | null;
};

export type Balance = { asset: string; available: string; locked: string; total: string };

export type LedgerEntry = {
  id: number;
  asset: string;
  deltaAvailable: string;
  deltaLocked: string;
  availableAfter: string;
  lockedAfter: string;
  kind: string;
  refType: string | null;
  refId: string | null;
  description: string | null;
  createdAt: string;
};

export type Order = {
  id: string;
  userId: string;
  symbol: string;
  side: "BUY" | "SELL";
  type: "LIMIT" | "MARKET";
  price: string | null;
  quantity: string;
  filledQuantity: string;
  remainingQuantity: string;
  status: "PENDING" | "OPEN" | "PARTIALLY_FILLED" | "FILLED" | "CANCELLED" | "REJECTED";
  reservedAsset: string;
  reservedAmount: string;
  rejectReason: string | null;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
};

export type TradeRecord = {
  id: string;
  symbol: string;
  side: "BUY" | "SELL";
  price: string;
  quantity: string;
  quoteQuantity: string;
  fee: string;
  orderId: string;
  executedAt: string;
};

export type InternalBook = {
  symbol: string;
  source: string;
  sequence: number;
  bids: { price: string; quantity: string }[];
  asks: { price: string; quantity: string }[];
  updatedAt: string;
};

export type Paged<T> = { items: T[]; page: number; pageSize: number; total: number; totalPages: number };

export type Profile = {
  id: string;
  email: string;
  displayName: string;
  country: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};
