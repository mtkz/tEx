import { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch, ApiError, errorMessage } from "../api/client";
import type { Balance, Market, Order } from "../api/types";
import { decimalsOf, floorTo, fmtPrice } from "../format";
import type { Ticker } from "../types";

type Props = {
  side: "BUY" | "SELL";
  market: Market;
  ticker?: Ticker;
  balance?: Balance;
  authenticated: boolean;
  onSubmitted: (order: Order) => void;
};

export function OrderForm({ side, market, ticker, balance, authenticated, onSubmitted }: Props) {
  const [type, setType] = useState<"LIMIT" | "MARKET">("LIMIT");
  const [price, setPrice] = useState(ticker?.last ?? market.lastPrice ?? "");
  const [quantity, setQuantity] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const asset = side === "BUY" ? market.quoteAsset : market.baseAsset;
  const available = balance ? Number(balance.available) : 0;
  const total = type === "LIMIT" && price && quantity ? Number(price) * Number(quantity) : null;

  const validate = (): string | null => {
    if (!/^[0-9]+(\.[0-9]+)?$/.test(quantity) || Number(quantity) <= 0) return "Enter a positive quantity";
    if (decimalsOf(quantity) > market.quantityPrecision) {
      return `Quantity allows at most ${market.quantityPrecision} decimals`;
    }
    if (Number(quantity) < Number(market.minQuantity)) {
      return `Minimum quantity is ${market.minQuantity} ${market.baseAsset}`;
    }
    if (Number(quantity) > Number(market.maxQuantity)) {
      return `Maximum quantity is ${market.maxQuantity} ${market.baseAsset}`;
    }
    if (type === "LIMIT") {
      if (!/^[0-9]+(\.[0-9]+)?$/.test(price) || Number(price) <= 0) return "Enter a positive price";
      if (decimalsOf(price) > market.pricePrecision) {
        return `Price allows at most ${market.pricePrecision} decimals`;
      }
      if (Number(price) * Number(quantity) < Number(market.minNotional)) {
        return `Minimum order value is ${market.minNotional} ${market.quoteAsset}`;
      }
      if (side === "BUY" && Number(price) * Number(quantity) > available) {
        return `Not enough ${market.quoteAsset}. Available ${balance?.available ?? "0"}`;
      }
    }
    if (side === "SELL" && Number(quantity) > available) {
      return `Not enough ${market.baseAsset}. Available ${balance?.available ?? "0"}`;
    }
    return null;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    try {
      const order = await apiFetch<Order>("/api/v1/orders", {
        method: "POST",
        body: JSON.stringify({
          symbol: market.symbol,
          side,
          type,
          price: type === "LIMIT" ? price : undefined,
          quantity,
        }),
      });
      setNotice(`${side} ${order.type} ${order.status.toLowerCase()} · ${order.filledQuantity}/${order.quantity} filled`);
      setQuantity("");
      onSubmitted(order);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Your session ended. Log in again");
      } else {
        setError(errorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  };

  const fillMax = () => {
    if (!Number.isFinite(available) || available <= 0) return;
    if (side === "SELL") {
      setQuantity(floorTo(String(available), market.quantityPrecision));
      return;
    }
    const reference = type === "LIMIT" ? Number(price) : Number(ticker?.last ?? 0);
    if (!reference || reference <= 0) return;
    setQuantity(floorTo(String(available / reference), market.quantityPrecision));
  };

  return (
    <form className={`order-form ${side.toLowerCase()}`} onSubmit={submit} noValidate>
      <div className="order-form-head">
        <h3>{side === "BUY" ? "Buy" : "Sell"} {market.baseAsset}</h3>
        <div className="segmented small">
          <button type="button" className={type === "LIMIT" ? "active" : ""} onClick={() => setType("LIMIT")}>
            Limit
          </button>
          <button type="button" className={type === "MARKET" ? "active" : ""} onClick={() => setType("MARKET")}>
            Market
          </button>
        </div>
      </div>

      {type === "LIMIT" ? (
        <label className="field">
          <span>Price ({market.quoteAsset})</span>
          <input
            inputMode="decimal"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="0.00"
            aria-label="Limit price"
          />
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
          <input
            inputMode="decimal"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            placeholder="0.00"
            aria-label="Quantity"
          />
          <button type="button" className="btn ghost tiny" onClick={fillMax} disabled={!authenticated}>
            Max
          </button>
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
        <Link className="btn primary wide" to={`/login?next=${encodeURIComponent(`/trade/${market.symbol}`)}`}>
          Log in to trade
        </Link>
      )}
      <p className="muted tiny">
        Orders match only inside tEx. The external {market.symbol} book is shown for reference and never fills your order.
      </p>
    </form>
  );
}
