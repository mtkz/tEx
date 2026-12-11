import type { TradeRecord } from "../api/types";
import { fmtDateTime, fmtPrice, fmtQty, prettySymbol } from "../format";

export function TradesTable({ trades }: { trades: TradeRecord[] }) {
  if (trades.length === 0) {
    return <div className="empty">No executed trades yet.</div>;
  }
  return (
    <div className="table-scroll">
      <table className="table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Pair</th>
            <th>Side</th>
            <th className="right">Price</th>
            <th className="right">Quantity</th>
            <th className="right">Total</th>
            <th className="right">Fee</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((trade) => (
            <tr key={trade.id}>
              <td className="muted small">{fmtDateTime(trade.executedAt)}</td>
              <td>{prettySymbol(trade.symbol)}</td>
              <td className={trade.side === "BUY" ? "up" : "down"}>{trade.side}</td>
              <td className="right mono">{fmtPrice(trade.price)}</td>
              <td className="right mono">{fmtQty(trade.quantity)}</td>
              <td className="right mono">{fmtPrice(trade.quoteQuantity)}</td>
              <td className="right mono muted">{trade.fee}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
