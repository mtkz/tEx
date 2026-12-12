'use client';
import { fmtClock, fmtPrice, fmtQty } from "../shared/format";
import type { Trade } from "../shared/types";

const ROWS = 20;

type Props = { trades: Trade[]; pricePrecision?: number; quantityPrecision?: number; loading?: boolean };

export function TradeTape({ trades, pricePrecision, quantityPrecision, loading }: Props) {
  const showShimmer = loading || trades.length === 0;

  if (showShimmer) {
    return (
      <div className="tape">
        <div className="tape-head">
          <span>Time</span>
          <span>Price</span>
          <span>Amount</span>
        </div>
        {Array.from({ length: ROWS }).map((_, i) => (
          <div key={`shimmer-${i}`} className="tape-row">
            <span className="skeleton" style={{ width: "70%" }} />
            <span className="skeleton" style={{ width: "60%" }} />
            <span className="skeleton" style={{ width: "50%" }} />
          </div>
        ))}
      </div>
    );
  }

  const display = [...trades.slice(0, ROWS), ...Array(Math.max(0, ROWS - trades.length)).fill(null)];

  return (
    <div className="tape">
      <div className="tape-head">
        <span>Time</span>
        <span>Price</span>
        <span>Amount</span>
      </div>
      {display.map((trade, idx) => {
        if (!trade) {
          return (
            <div key={`empty-${idx}`} className="tape-row">
              <span className="muted">–</span>
              <span className="muted">–</span>
              <span className="muted">–</span>
            </div>
          );
        }
        return (
          <div key={`${trade.id}-${trade.time}`} className={`tape-row ${trade.side}`}>
            <span>{fmtClock(trade.time)}</span>
            <span>{fmtPrice(trade.price, pricePrecision)}</span>
            <span>{fmtQty(trade.quantity, quantityPrecision)}</span>
          </div>
        );
      })}
    </div>
  );
}
