'use client';
import type { Market, Order } from "../shared/api/types";
import { fmtDateTime, fmtPrice, fmtQty, prettySymbol } from "../shared/format";

type Props = {
  orders: Order[];
  onCancel?: (id: string) => void;
  cancellingId?: string | null;
  markets?: Market[];
};

const OPEN = new Set(["PENDING", "OPEN", "PARTIALLY_FILLED"]);

export function OrdersTable({ orders, onCancel, cancellingId, markets }: Props) {
  if (orders.length === 0) {
    return <div className="empty">No orders here yet.</div>;
  }
  return (
    <div className="table-scroll">
      <table className="table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Pair</th>
            <th>Side</th>
            <th>Type</th>
            <th className="right">Price</th>
            <th className="right">Quantity</th>
            <th className="right">Filled</th>
            <th className="right">Remaining</th>
            <th>Status</th>
            {onCancel ? <th /> : null}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="muted small">{fmtDateTime(order.createdAt)}</td>
              <td>{prettySymbol(order.symbol)}</td>
              <td className={order.side === "BUY" ? "up" : "down"}>{order.side}</td>
              <td className="muted">{order.type}</td>
              <td className="right mono">{order.price ? fmtPrice(order.price, markets?.find((m) => m.symbol === order.symbol)?.pricePrecision) : "market"}</td>
              <td className="right mono">{fmtQty(order.quantity, markets?.find((m) => m.symbol === order.symbol)?.quantityPrecision)}</td>
              <td className="right mono">{fmtQty(order.filledQuantity, markets?.find((m) => m.symbol === order.symbol)?.quantityPrecision)}</td>
              <td className="right mono">{fmtQty(order.remainingQuantity, markets?.find((m) => m.symbol === order.symbol)?.quantityPrecision)}</td>
              <td>
                <span className={`badge ${order.status.toLowerCase()}`}>{order.status}</span>
                {order.rejectReason ? <span className="muted small block">{order.rejectReason}</span> : null}
              </td>
              {onCancel ? (
                <td className="right">
                  {OPEN.has(order.status) ? (
                    <button
                      type="button"
                      className="btn ghost small"
                      disabled={cancellingId === order.id}
                      onClick={() => onCancel(order.id)}
                    >
                      {cancellingId === order.id ? "Cancelling…" : "Cancel"}
                    </button>
                  ) : null}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
