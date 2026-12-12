'use client';
import { useI18n } from "../../../shared/i18n";
import { SkeletonRows } from "../../../components/ui";
import { fmtDateTime, fmtPrice, fmtSigned, prettySymbol } from "../../../shared/format";
import { Pager } from "../../../components/Pager";
import type { LedgerEntry, Paged } from "../../../shared/api/types";

type Props = {
  ledger: Paged<LedgerEntry> | undefined;
  loading: boolean;
  empty: boolean;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function LedgerPanel({ ledger, loading, empty, page, totalPages, onPageChange }: Props) {
  const { t } = useI18n();
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t("wallet.title")}</h2>
        <span className="muted small">{ledger ? `${ledger.total} entries` : ""}</span>
      </div>
      {loading ? <SkeletonRows rows={5} cols={7} /> : empty ? <div className="empty">{t("orders.empty")}</div> : (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Time</th>
                <th>{t("wallet.asset")}</th>
                <th>Type</th>
                <th>Description</th>
                <th className="right">Available change</th>
                <th className="right">Locked change</th>
                <th className="right">Available after</th>
              </tr>
            </thead>
            <tbody>
              {(ledger?.items ?? []).map((entry) => (
                <tr key={entry.id}>
                  <td className="muted small">{fmtDateTime(entry.createdAt)}</td>
                  <td>{entry.asset}</td>
                  <td className="muted">{entry.kind}</td>
                  <td className="small">{entry.description ?? prettySymbol(entry.refId ?? "")}</td>
                  <td className={`right mono ${Number(entry.deltaAvailable) > 0 ? "up" : Number(entry.deltaAvailable) < 0 ? "down" : "muted"}`}>
                    {fmtSigned(entry.deltaAvailable)}
                  </td>
                  <td className="right mono muted">{fmtSigned(entry.deltaLocked)}</td>
                  <td className="right mono">{fmtPrice(entry.availableAfter)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={ledger?.page ?? page} totalPages={totalPages} total={ledger?.total} onPrev={() => onPageChange(Math.max(1, page - 1))} onNext={() => onPageChange(page + 1)} />
    </section>
  );
}
