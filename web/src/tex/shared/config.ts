'use client';
export const MARKET_WS_URL = (process.env.NEXT_PUBLIC_WS_URL as string | undefined) ?? "ws://127.0.0.1:8090/ws";
export const FALLBACK_INTERVALS = ["1s", "5s", "15s", "30s", "1m", "3m", "5m", "15m", "30m", "1h", "4h", "1d", "1w"];
