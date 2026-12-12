'use client';
import { TradesTable } from "../../../components/TradesTable";
import { SkeletonRows } from "../../../components/ui";
import { useI18n } from "../../../shared/i18n";
import type { Market, TradeRecord } from "../../../shared/api/types";

type Props = {
  symbol: string;
  authenticated: boolean;
  loading?: boolean;
  trades: TradeRecord[];
  markets?: Market[];
  total?: number;
};

export function MyTradesPanel({ symbol, authenticated, loading, trades, markets, total }: Props) {
  const { t } = useI18n();
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t("trade.myTrades")} · {symbol}</h2>
        <span className="muted small">{typeof total === "number" ? `${total} executions` : ""}</span>
      </div>
      {!authenticated ? (
        <div className="empty">Log in to see your executions.</div>
      ) : loading ? (
        <SkeletonRows rows={4} cols={7} />
      ) : (
        <TradesTable trades={trades} markets={markets} />
      )}
    </section>
  );
}
