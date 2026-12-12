'use client';
import { TradeTape } from "../../../components/TradeTape";
import { useI18n } from "../../../shared/i18n";
import type { Trade } from "../../../shared/types";

type Props = { trades: Trade[]; provider: string | null; pricePrecision?: number; quantityPrecision?: number; loading?: boolean; };

export function ExternalTradesPanel({ trades, provider, pricePrecision, quantityPrecision, loading }: Props) {
  const { t } = useI18n();
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t("trade.externalTrades")}</h2>
        <span className="muted small">{provider ?? ""}</span>
      </div>
      <TradeTape trades={trades} pricePrecision={pricePrecision} quantityPrecision={quantityPrecision} loading={loading} />
    </section>
  );
}
