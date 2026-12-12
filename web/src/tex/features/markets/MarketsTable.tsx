'use client';
import { Link } from "react-router-dom";
import { useI18n } from "../../shared/i18n";
import { fmtPrice, fmtVolume, prettySymbol } from "../../shared/format";
import type { Market } from "../../shared/api/types";
import { Sparkline } from "../../components/Sparkline";
import { SkeletonRows } from "../../components/ui";

type Row = Market & { price: string | null; volume: string | null };

type Props = {
  rows: Row[];
  loading: boolean;
  emptyLabel: string;
  sparklines?: Record<string, number[]>;
};

export function MarketsTable({ rows, loading, emptyLabel, sparklines }: Props) {
  const { t } = useI18n();
  if (loading) return <SkeletonRows rows={8} cols={6} />;
  if (rows.length === 0) return <div className="empty">{emptyLabel}</div>;
  return (
    <table className="table markets-table">
      <thead>
        <tr>
          <th>{t("markets.pair")}</th>
          <th className="right">{t("markets.lastPrice")}</th>
          <th className="right">{t("markets.change24h")}</th>
          <th className="right">{t("markets.volume24h")}</th>
          <th>{t("markets.status")}</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {rows.map((market) => (
          <tr key={market.symbol}>
            <td>
              <div className="pair-cell-wrap">
                <Sparkline values={sparklines?.[market.symbol] ?? []} />
                <Link className="pair-cell" to={`/price/${market.symbol}`}>
                  <strong>{prettySymbol(market.symbol)}</strong>
                  <span className="muted small">{market.symbol}</span>
                </Link>
              </div>
            </td>
            <td className="right mono">{fmtPrice(market.price, market.pricePrecision)}</td>
            <td className="right mono muted">{market.change24h ? fmtPrice(market.change24h, market.pricePrecision) : "–"}</td>
            <td className="right mono">{fmtVolume(market.volume)}</td>
            <td><span className={market.tradingEnabled ? "badge up" : "badge"}>{market.tradingEnabled ? t("markets.tradable") : market.status}</span></td>
            <td className="right"><Link className="btn ghost small" to={`/trade/${market.symbol}`}>{t("markets.trade")}</Link></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
