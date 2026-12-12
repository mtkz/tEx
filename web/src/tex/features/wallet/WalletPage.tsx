'use client';
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { apiFetch } from "../../shared/api/client";
import type { Balance, LedgerEntry, Market, Paged } from "../../shared/api/types";
import { useI18n } from "../../shared/i18n";
import { PageHeader } from "../../components/PageHeader";
import { BalancesPanel } from "./widgets/BalancesPanel";
import { LedgerPanel } from "./widgets/LedgerPanel";

export function WalletPage() {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const balances = useQuery({ queryKey: ["balances"], queryFn: () => apiFetch<Balance[]>("/api/v1/wallet/balances") });
  const ledger = useQuery({ queryKey: ["ledger", page], queryFn: () => apiFetch<Paged<LedgerEntry>>(`/api/v1/wallet/ledger?page=${page}&pageSize=20`) });
  const markets = useQuery({ queryKey: ["markets"], queryFn: () => apiFetch<Market[]>("/api/v1/markets"), refetchInterval: 5000 });

  const prices = useMemo(() => {
    const map: Record<string, number> = { USDT: 1 };
    for (const market of markets.data ?? []) {
      if (market.quoteAsset === "USDT" && market.lastPrice) map[market.baseAsset] = Number(market.lastPrice);
    }
    return map;
  }, [markets.data]);

  const estimate = useMemo(
    () => (balances.data ?? []).reduce((sum, item) => sum + Number(item.total) * (prices[item.asset] ?? 0), 0),
    [balances.data, prices],
  );

  const totalPages = Math.max(1, ledger.data?.totalPages ?? 1);

  return (
    <div className="stack">
      <PageHeader title={t("wallet.title")} subtitle={t("wallet.available")} right={<div className="estimate"><span className="muted small">{t("wallet.available")}</span><strong className="mono">{estimate.toFixed(2)} USDT</strong></div>} />
      <div className="alert info">{t("wallet.locked")}</div>
      <BalancesPanel balances={balances.data} markets={markets.data} prices={prices} loading={balances.isLoading} error={balances.isError} />
      <LedgerPanel ledger={ledger.data} loading={ledger.isLoading} empty={(ledger.data?.items.length ?? 0) === 0} page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
