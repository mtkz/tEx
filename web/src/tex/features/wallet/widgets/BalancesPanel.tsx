'use client';
import { Link } from "react-router-dom";
import { useI18n } from "../../../shared/i18n";
import { SkeletonRows } from "../../../components/ui";
import { fmtPrice } from "../../../shared/format";
import type { Balance, Market } from "../../../shared/api/types";

type Props = {
  balances: Balance[] | undefined;
  markets: Market[] | undefined;
  prices: Record<string, number>;
  loading: boolean;
  error: boolean;
};

export function BalancesPanel({ balances, markets, prices, loading, error }: Props) {
  const { t } = useI18n();
  return (
    <section className="panel">
      <div className="panel-head"><h2>{t("wallet.available")}</h2></div>
      {error ? <div className="alert error">Could not load balances.</div> : null}
      {loading ? <SkeletonRows rows={4} cols={6} /> : (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>{t("wallet.asset")}</th>
                <th className="right">{t("wallet.available")}</th>
                <th className="right">{t("wallet.locked")}</th>
                <th className="right">{t("common.submit")}</th>
                <th className="right">Estimate (USDT)</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {(balances ?? []).map((balance) => (
                <tr key={balance.asset}>
                  <td>
                    <strong>{balance.asset}</strong>
                    <span className="muted small block">{markets?.find((m) => m.baseAsset === balance.asset)?.symbol ?? t("wallet.asset")}</span>
                  </td>
                  <td className="right mono">{fmtPrice(balance.available)}</td>
                  <td className="right mono">{fmtPrice(balance.locked)}</td>
                  <td className="right mono">{fmtPrice(balance.total)}</td>
                  <td className="right mono muted">{fmtPrice(String(Number(balance.total) * (prices[balance.asset] ?? 0)))}</td>
                  <td className="right">
                    <Link className="btn ghost small" to={`/trade/${balance.asset}USDT`}>{t("markets.trade")}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
