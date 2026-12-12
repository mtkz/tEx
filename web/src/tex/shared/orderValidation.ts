'use client';
import type { Market } from "./api/types";
import { decimalsOf } from "./format";

export type OrderValidationInput = {
  side: "BUY" | "SELL";
  type: "LIMIT" | "MARKET";
  price: string;
  quantity: string;
  market: Market;
  available: number;
};

export function validateOrder(input: OrderValidationInput): string | null {
  const { side, type, price, quantity, market, available } = input;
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
      return `Not enough ${market.quoteAsset}. Available ${available}`;
    }
  }
  if (side === "SELL" && Number(quantity) > available) {
    return `Not enough ${market.baseAsset}. Available ${available}`;
  }
  return null;
}
