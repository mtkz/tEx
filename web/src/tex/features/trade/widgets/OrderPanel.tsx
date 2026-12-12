'use client';
import { OrderForm } from "../../../components/OrderForm";
import { useI18n } from "../../../shared/i18n";
import type { Balance, Market } from "../../../shared/api/types";
import type { Ticker } from "../../../shared/types";

type Props = {
  market: Market;
  ticker?: Ticker;
  quoteBalance?: Balance;
  baseBalance?: Balance;
  authenticated: boolean;
  onSubmitted: (order: { status: string; side: string; quantity: string }) => void;
};

export function OrderPanel({ market, ticker, quoteBalance, baseBalance, authenticated, onSubmitted }: Props) {
  const { t } = useI18n();
  return (
    <section className="panel order-panel">
      <div className="panel-head">
        <h2>{t("trade.placeOrder")}</h2>
        <span className="muted small">min {market.minNotional} {market.quoteAsset}</span>
      </div>
      <div className="order-forms">
        <OrderForm side="BUY" market={market} ticker={ticker as any} balance={quoteBalance} authenticated={authenticated} onSubmitted={onSubmitted as any} />
        <OrderForm side="SELL" market={market} ticker={ticker as any} balance={baseBalance} authenticated={authenticated} onSubmitted={onSubmitted as any} />
      </div>
    </section>
  );
}
