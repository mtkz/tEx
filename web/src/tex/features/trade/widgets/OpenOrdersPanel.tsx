'use client';
import { Link } from "react-router-dom";
import { useI18n } from "../../../shared/i18n";
import { OrdersTable } from "../../../components/OrdersTable";
import { SkeletonRows } from "../../../components/ui";
import type { Market, Order } from "../../../shared/api/types";

type Props = {
  symbol: string;
  authenticated: boolean;
  loading: boolean;
  orders: Order[];
  markets?: Market[];
  cancellingId: string | null;
  cancelError: string | null;
  onCancel: (id: string) => void;
};

export function OpenOrdersPanel({ symbol, authenticated, loading, orders, markets, cancellingId, cancelError, onCancel }: Props) {
  const { t } = useI18n();
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t("trade.openOrders")} · {symbol}</h2>
        <Link className="muted small" to="/orders">All orders</Link>
      </div>
      {!authenticated ? (
        <div className="empty"><Link to={`/login?next=${encodeURIComponent(`/trade/${symbol}`)}`}>Log in</Link> to see and cancel your orders.</div>
      ) : loading ? (
        <SkeletonRows rows={4} cols={8} />
      ) : (
        <OrdersTable orders={orders} onCancel={onCancel} cancellingId={cancellingId} markets={markets} />
      )}
      {cancelError ? <div className="alert error">{cancelError}</div> : null}
    </section>
  );
}
