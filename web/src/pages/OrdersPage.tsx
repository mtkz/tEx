import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch, errorMessage } from "../api/client";
import type { Order, Paged, TradeRecord } from "../api/types";
import { OrdersTable } from "../components/OrdersTable";
import { TradesTable } from "../components/TradesTable";
import { prettySymbol } from "../format";

type Tab = "open" | "history" | "trades";

export function OrdersPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("open");
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const open = useQuery({
    queryKey: ["orders", "open", page],
    queryFn: () => apiFetch<Paged<Order>>(`/api/v1/orders/open?page=${page}&pageSize=25`),
    enabled: tab === "open",
    refetchInterval: 5000,
  });
  const history = useQuery({
    queryKey: ["orders", "history", page],
    queryFn: () => apiFetch<Paged<Order>>(`/api/v1/orders/history?page=${page}&pageSize=25`),
    enabled: tab === "history",
  });
  const trades = useQuery({
    queryKey: ["trades", "my", page],
    queryFn: () => apiFetch<Paged<TradeRecord>>(`/api/v1/trades/my?page=${page}&pageSize=25`),
    enabled: tab === "trades",
    refetchInterval: 5000,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["orders"] });
    queryClient.invalidateQueries({ queryKey: ["balances"] });
    queryClient.invalidateQueries({ queryKey: ["ledger"] });
    queryClient.invalidateQueries({ queryKey: ["trades"] });
  };

  const cancelOrder = async (id: string) => {
    setCancelling(id);
    setError(null);
    try {
      await apiFetch<Order>(`/api/v1/orders/${id}`, { method: "DELETE" });
      refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setCancelling(null);
    }
  };

  const active = tab === "open" ? open : tab === "history" ? history : trades;
  const pageData = active.data;
  const totalPages = Math.max(1, pageData?.totalPages ?? 1);

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h1>Orders</h1>
          <p className="muted">Open orders, history and your executed trades.</p>
        </div>
        <Link className="btn ghost" to="/trade/BTCUSDT">
          Open trading page
        </Link>
      </header>

      <div className="tabs big">
        <button type="button" className={tab === "open" ? "tab active" : "tab"} onClick={() => { setTab("open"); setPage(1); }}>
          Open orders
        </button>
        <button type="button" className={tab === "history" ? "tab active" : "tab"} onClick={() => { setTab("history"); setPage(1); }}>
          Order history
        </button>
        <button type="button" className={tab === "trades" ? "tab active" : "tab"} onClick={() => { setTab("trades"); setPage(1); }}>
          My trades
        </button>
      </div>

      {error ? <div className="alert error">{error}</div> : null}
      {active.isError ? <div className="alert error">Could not load your {tab === "trades" ? "trades" : "orders"}.</div> : null}

      <section className="panel">
        {active.isLoading ? (
          <div className="empty">Loading…</div>
        ) : tab === "trades" ? (
          <TradesTable trades={trades.data?.items ?? []} />
        ) : (
          <OrdersTable
            orders={(tab === "open" ? open.data?.items : history.data?.items) ?? []}
            onCancel={tab === "open" ? cancelOrder : undefined}
            cancellingId={cancelling}
          />
        )}
        <div className="pager">
          <button type="button" className="btn ghost small" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
            Previous
          </button>
          <span className="muted small">
            Page {page} of {totalPages} · {pageData?.total ?? 0} total
          </span>
          <button
            type="button"
            className="btn ghost small"
            disabled={page >= totalPages}
            onClick={() => setPage((value) => value + 1)}
          >
            Next
          </button>
        </div>
      </section>
      <p className="muted small">
        Fee is zero in this MVP. {prettySymbol("BTCUSDT")} shows the live internal flow; external Bybit liquidity never executes your order.
      </p>
    </div>
  );
}
