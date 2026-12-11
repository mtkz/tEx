import { fmtClock, fmtPrice, fmtQty } from "../format";
import type { Trade } from "../types";

type Props = { trades: Trade[] };

export function TradeTape({ trades }: Props) {
  if (trades.length === 0) {
    return <div className="empty">Waiting for trades…</div>;
  }
  return (
    <div className="tape">
      <div className="tape-head">
        <span>Time</span>
        <span>Price</span>
        <span>Amount</span>
      </div>
      {trades.slice(0, 20).map((trade) => (
        <div key={`${trade.id}-${trade.time}`} className={`tape-row ${trade.side}`}>
          <span>{fmtClock(trade.time)}</span>
          <span>{fmtPrice(trade.price)}</span>
          <span>{fmtQty(trade.quantity)}</span>
        </div>
      ))}
    </div>
  );
}
