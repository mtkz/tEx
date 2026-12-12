'use client';
import type { Candle } from "../../../shared/types";
import { CandleChart } from "../../../components/CandleChart";

type Props = {
  symbol: string;
  intervals: string[];
  interval: string;
  candles: Candle[];
  pricePrecision?: number;
  onIntervalChange: (item: string) => void;
};

export function TradeChartPanel({ symbol, intervals, interval, candles, pricePrecision, onIntervalChange }: Props) {
  return (
    <section className="panel chart-panel">
      <div className="panel-head">
        <h2>{symbol} chart <span className="muted small">external market data</span></h2>
        <div className="tabs">
          {intervals.map((item) => (
            <button
              key={item}
              type="button"
              className={item === interval ? "tab active" : "tab"}
              onClick={() => onIntervalChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <CandleChart candles={candles} interval={interval} pricePrecision={pricePrecision} />
    </section>
  );
}
