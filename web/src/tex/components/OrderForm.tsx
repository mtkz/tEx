'use client';
import { useState } from "react";
import { apiFetch, ApiError, errorMessage } from "../shared/api/client";
import type { Balance, Market, Order } from "../shared/api/types";
import { floorTo } from "../shared/format";
import type { Ticker } from "../shared/types";
import { validateOrder } from "../shared/orderValidation";
import { OrderFormView } from "./OrderFormView";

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

  const available = balance ? Number(balance.available) : 0;
  const total = type === "LIMIT" && price && quantity ? Number(price) * Number(quantity) : null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const problem = validateOrder({ side, type, price, quantity, market, available });
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    try {
      const order = await apiFetch<Order>("/api/v1/orders", {
        method: "POST",
        body: JSON.stringify({ symbol: market.symbol, side, type, price: type === "LIMIT" ? price : undefined, quantity }),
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
    <OrderFormView
      side={side} market={market} type={type} price={price} quantity={quantity} busy={busy}
      error={error} notice={notice} authenticated={authenticated} available={available} total={total}
      onTypeChange={setType} onPriceChange={setPrice} onQuantityChange={setQuantity}
      onSubmit={submit} onFillMax={fillMax}
    />
  );
}
