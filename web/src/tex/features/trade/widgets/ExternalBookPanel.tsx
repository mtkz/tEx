'use client';
import { fmtClock } from "../../../shared/format";
import { useI18n } from "../../../shared/i18n";
import { OrderBook as OrderBookView } from "../../../components/OrderBook";
import type { OrderBook as OrderBookType } from "../../../shared/types";

type Props = { book?: OrderBookType; pricePrecision?: number; quantityPrecision?: number; };

export function ExternalBookPanel({ book, pricePrecision, quantityPrecision }: Props) {
  const { t } = useI18n();
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t("trade.externalBook")}</h2>
        <span className="muted small">{book ? fmtClock(book.time) : ""}</span>
      </div>
      <OrderBookView book={book} pricePrecision={pricePrecision} quantityPrecision={quantityPrecision} />
      <p className="muted tiny">{t("trade.bybitPublicBook")}</p>
    </section>
  );
}
