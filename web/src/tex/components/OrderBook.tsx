'use client';
import { fmtPrice, fmtQty } from "../shared/format";
import type { OrderBook as Book } from "../shared/types";

const ROWS = 8;

type Props = {
  book?: Book;
  pricePrecision?: number;
  quantityPrecision?: number;
};

export function OrderBook({ book, pricePrecision, quantityPrecision }: Props) {
  if (!book) {
    return (
      <div className="book">
        <div className="book-head">
          <span>Price</span>
          <span>Amount</span>
        </div>
        <div className="book-side book-side-asks">
          {Array.from({ length: ROWS }).map((_, i) => (
            <div key={`ask-s-${i}`} className="book-row ask skeleton-row">
              <span className="skeleton" style={{ width: "40%" }} />
              <span className="skeleton" style={{ width: "55%" }} />
            </div>
          ))}
        </div>
        <div className="spread">
          <span>spread</span>
          <span>–</span>
          <span>–</span>
        </div>
        <div className="book-side book-side-bids">
          {Array.from({ length: ROWS }).map((_, i) => (
            <div key={`bid-s-${i}`} className="book-row bid skeleton-row">
              <span className="skeleton" style={{ width: "40%" }} />
              <span className="skeleton" style={{ width: "55%" }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const asks = book.asks.slice(0, ROWS);
  const bids = book.bids.slice(0, ROWS);
  const max = Math.max(
    ...bids.map((l) => Number(l.quantity)),
    ...asks.map((l) => Number(l.quantity)),
    1,
  );

  const askDisplay = [...[...asks].reverse(), ...Array(Math.max(0, ROWS - asks.length)).fill(null)];
  const bidDisplay = [...bids, ...Array(Math.max(0, ROWS - bids.length)).fill(null)];

  const rows = (levels: (typeof asks[number] | null)[], side: "bid" | "ask") =>
    levels.map((level, idx) => {
      if (!level) {
        return (
          <div key={`${side}-empty-${idx}`} className={`book-row ${side}`}>
            <span className="book-price muted">–</span>
            <span className="book-amount muted">–</span>
          </div>
        );
      }
      return (
        <div key={`${side}-${level.price}`} className={`book-row ${side}`}>
          <span className="depth" style={{ width: `${(Number(level.quantity) / max) * 100}%` }} />
          <span className="book-price">{fmtPrice(level.price, pricePrecision)}</span>
          <span className="book-amount">{fmtQty(level.quantity, quantityPrecision)}</span>
        </div>
      );
    });

  return (
    <div className="book">
      <div className="book-head">
        <span>Price</span>
        <span>Amount</span>
      </div>
      <div className="book-side book-side-asks">{rows(askDisplay, "ask")}</div>
      <div className="spread">
        <span>spread</span>
        <span>{fmtPrice(book.asks[0]?.price, pricePrecision)}</span>
        <span>{fmtPrice(book.bids[0]?.price, pricePrecision)}</span>
      </div>
      <div className="book-side book-side-bids">{rows(bidDisplay, "bid")}</div>
    </div>
  );
}
