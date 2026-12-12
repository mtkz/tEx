'use client';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/PageHeader";
import { Pager } from "../../components/Pager";
import { apiFetch, errorMessage } from "../../shared/api/client";
import type { Market, Order, Paged, TradeRecord } from "../../shared/api/types";
import { OrdersTable } from "../../components/OrdersTable";
import { TradesTable } from "../../components/TradesTable";
import { useI18n } from "../../shared/i18n";
import { SkeletonRows } from "../../components/ui";

type Tab = "open" | "history" | "trades";

export function OrdersPage() {
  const { t } = useI18n();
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
  const markets = useQuery({
    queryKey: ["markets"],
    queryFn: () => apiFetch<Market[]>(`/api/v1/markets`),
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
      <PageHeader title={t("orders.title")} subtitle={t("orders.empty")} right={<Link className="btn ghost" to="/trade/BTCUSDT">{t("home.openTrade")}</Link>} />

      <div className="tabs big">
        <button type="button" className={tab === "open" ? "tab active" : "tab"} onClick={() => { setTab("open"); setPage(1); }}>
          {t("orders.title")}
        </button>
        <button type="button" className={tab === "history" ? "tab active" : "tab"} onClick={() => { setTab("history"); setPage(1); }}>
          {t("orders.title")}
        </button>
        <button type="button" className={tab === "trades" ? "tab active" : "tab"} onClick={() => { setTab("trades"); setPage(1); }}>
          {t("trade.buy")}
        </button>
      </div>

      {error ? <div className="alert error">{error}</div> : null}
      {active.isError ? <div className="alert error">Could not load your {tab === "trades" ? "trades" : "orders"}.</div> : null}

      <section className="panel">
        {active.isLoading ? (
          <SkeletonRows rows={6} cols={tab === "trades" ? 7 : 9} />
        ) : tab === "trades" ? (
          <TradesTable trades={trades.data?.items ?? []} markets={markets.data} />
        ) : (
          <OrdersTable
            orders={(tab === "open" ? open.data?.items : history.data?.items) ?? []}
            onCancel={tab === "open" ? cancelOrder : undefined}
            cancellingId={cancelling}
            markets={markets.data}
          />
        )}
        <Pager page={page} totalPages={totalPages} total={pageData?.total ?? 0} onPrev={() => setPage((v) => Math.max(1, v - 1))} onNext={() => setPage((v) => v + 1)} />
      </section>
      <p className="muted small">
        {t("orders.note")}
      </p>
    </div>
  );
}
