import { fmtPrice, fmtQty } from "../format";
import type { OrderBook as Book } from "../types";

type Props = { book?: Book };

export function OrderBook({ book }: Props) {
  if (!book) {
    return <div className="empty">Waiting for the order book…</div>;
  }
  const bids = book.bids.slice(0, 8);
  const asks = book.asks.slice(0, 8);
  const max = Math.max(
    ...bids.map((l) => Number(l.quantity)),
    ...asks.map((l) => Number(l.quantity)),
    1,
  );

  const rows = (levels: typeof bids, side: "bid" | "ask") =>
    levels.map((level) => (
      <div key={`${side}-${level.price}`} className={`book-row ${side}`}>
        <span className="depth" style={{ width: `${(Number(level.quantity) / max) * 100}%` }} />
        <span>{fmtPrice(level.price)}</span>
        <span>{fmtQty(level.quantity)}</span>
      </div>
    ));

  return (
    <div className="book">
      <div className="book-head">
        <span>Price</span>
        <span>Amount</span>
      </div>
      <div className="book-side">{rows([...asks].reverse(), "ask")}</div>
      <div className="spread">
        <span>spread</span>
        <span>{fmtPrice(book.asks[0]?.price)}</span>
        <span>{fmtPrice(book.bids[0]?.price)}</span>
      </div>
      <div className="book-side">{rows(bids, "bid")}</div>
    </div>
  );
}
