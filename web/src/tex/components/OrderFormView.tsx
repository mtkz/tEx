'use client';
import { Link } from "react-router-dom";
import type { Market } from "../shared/api/types";
import { fmtPrice } from "../shared/format";

type Props = {
  side: "BUY" | "SELL";
  market: Market;
  type: "LIMIT" | "MARKET";
  price: string;
  quantity: string;
  busy: boolean;
  error: string | null;
  notice: string | null;
  authenticated: boolean;
  available: number;
  total: number | null;
  onTypeChange: (type: "LIMIT" | "MARKET") => void;
  onPriceChange: (value: string) => void;
  onQuantityChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  onFillMax: () => void;
};

export function OrderFormView({
  side, market, type, price, quantity, busy, error, notice, authenticated, available, total,
  onTypeChange, onPriceChange, onQuantityChange, onSubmit, onFillMax,
}: Props) {
  const asset = side === "BUY" ? market.quoteAsset : market.baseAsset;
  return (
    <form className={`order-form ${side.toLowerCase()}`} onSubmit={onSubmit} noValidate>
      <div className="order-form-head">
        <h3>{side === "BUY" ? "Buy" : "Sell"} {market.baseAsset}</h3>
        <div className="segmented small">
          <button type="button" className={type === "LIMIT" ? "active" : ""} onClick={() => onTypeChange("LIMIT")}>Limit</button>
          <button type="button" className={type === "MARKET" ? "active" : ""} onClick={() => onTypeChange("MARKET")}>Market</button>
        </div>
      </div>

      {type === "LIMIT" ? (
        <label className="field">
          <span>Price ({market.quoteAsset})</span>
          <input inputMode="decimal" value={price} onChange={(event) => onPriceChange(event.target.value)} placeholder="0.00" aria-label="Limit price" />
        </label>
      ) : (
        <div className="field readonly">
          <span>Price</span>
          <div className="value">Best available internal price</div>
        </div>
      )}

      <label className="field">
        <span>Quantity ({market.baseAsset})</span>
        <div className="input-row">
          <input inputMode="decimal" value={quantity} onChange={(event) => onQuantityChange(event.target.value)} placeholder="0.00" aria-label="Quantity" />
          <button type="button" className="btn ghost tiny" onClick={onFillMax} disabled={!authenticated}>Max</button>
        </div>
      </label>

      <div className="order-summary">
        <div>
          <span className="muted">Available</span>
          <span className="mono">{authenticated ? fmtPrice(String(available)) : "Sign in"} {asset}</span>
        </div>
        <div>
          <span className="muted">Total</span>
          <span className="mono">{total !== null ? fmtPrice(String(total)) : "market"} {market.quoteAsset}</span>
        </div>
      </div>

      {error ? <div className="alert error">{error}</div> : null}
      {notice ? <div className="alert ok">{notice}</div> : null}

      {authenticated ? (
        <button type="submit" className={`btn wide ${side === "BUY" ? "buy" : "sell"}`} disabled={busy}>
          {busy ? "Sending…" : `${side === "BUY" ? "Buy" : "Sell"} ${market.baseAsset}`}
        </button>
      ) : (
        <Link className="btn primary wide" to={`/login?next=${encodeURIComponent(`/trade/${market.symbol}`)}`}>Log in to trade</Link>
      )}
      <p className="muted tiny">Orders match only inside tEx. The external {market.symbol} book is shown for reference and never fills your order.</p>
    </form>
  );
}
