'use client';
const QUOTES = ["USDT", "USDC", "FDUSD", "BUSD", "TUSD", "USDP", "DAI", "USD", "BTC", "ETH", "EUR", "TRY"];

export function prettySymbol(symbol: string): string {
  for (const quote of QUOTES) {
    if (symbol.endsWith(quote) && symbol.length > quote.length) {
      return `${symbol.slice(0, -quote.length)}/${quote}`;
    }
  }
  return symbol;
}

export function fmtPrice(raw?: string | null, decimals?: number): string {
  if (!raw) return "–";
  const n = Number(raw);
  if (!Number.isFinite(n)) return raw;
  const digits = decimals ?? (n >= 1000 ? 2 : n >= 1 ? 4 : n >= 0.01 ? 6 : 8);
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function fmtQty(raw?: string | null, decimals?: number): string {
  if (!raw) return "–";
  const n = Number(raw);
  if (!Number.isFinite(n)) return raw;
  const digits = decimals ?? (n >= 1000 ? 2 : n >= 1 ? 4 : 6);
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function fmtVolume(raw?: string | null): string {
  if (!raw) return "–";
  const n = Number(raw);
  if (!Number.isFinite(n)) return raw;
  return n.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
}

export function fmtClock(iso?: string | null): string {
  if (!iso) return "–";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "–";
  return d.toLocaleTimeString("en-GB", { hour12: false });
}

export function fmtDateTime(raw?: string | null): string {
  if (!raw) return "\u2013";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "\u2013";
  return d.toLocaleString("en-GB", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  });
}

export function fmtSigned(raw?: string | null): string {
  if (raw === undefined || raw === null || raw === "") return "\u2013";
  const n = Number(raw);
  if (!Number.isFinite(n)) return raw;
  return `${n > 0 ? "+" : ""}${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export function decimalsOf(raw: string): number {
  const index = raw.indexOf(".");
  return index < 0 ? 0 : raw.length - index - 1;
}

/** Floors a decimal string to a fixed number of decimals, without floats. */
export function floorTo(raw: string, decimals: number): string {
  if (!/^[0-9]+(\.[0-9]+)?$/.test(raw)) return "0";
  const [whole, fraction = ""] = raw.split(".");
  if (decimals === 0) return whole;
  const cut = fraction.slice(0, decimals).padEnd(decimals, "0");
  return `${whole}.${cut}`;
}
