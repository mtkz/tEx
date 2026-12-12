'use client';
import { OrderBook as OrderBookView } from "../../../components/OrderBook";
import { useI18n } from "../../../shared/i18n";

type Props = {
  sequence?: number;
  reachable: boolean;
  pricePrecision?: number;
  quantityPrecision?: number;
  book?: { symbol: string; time: string; bids: { price: string; quantity: string }[]; asks: { price: string; quantity: string }[] };
};

export function InternalBookPanel({ sequence, reachable, pricePrecision, quantityPrecision, book }: Props) {
  const { t } = useI18n();
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t("trade.internalBook")}</h2>
        <span className="muted small">sequence {sequence ?? "–"}</span>
      </div>
      {!reachable ? <div className="empty">The matching engine is not reachable.</div> : <OrderBookView book={book} pricePrecision={pricePrecision} quantityPrecision={quantityPrecision} />}
      <p className="muted tiny">{t("trade.internalOnly")}</p>
    </section>
  );
}
