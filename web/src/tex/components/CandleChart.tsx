'use client';
import { fmtPrice } from "../shared/format";
import type { Candle } from "../shared/types";

type Props = { candles: Candle[]; interval?: string; pricePrecision?: number };

const WIDTH = 1000;
const HEIGHT = 360;
const PAD = 12;

export function CandleChart({ candles, interval, pricePrecision }: Props) {
  const shown = candles.slice(-80);
  if (shown.length === 0) {
    return (
      <div className="empty">
        Waiting for {interval ? `${interval} ` : ""}candles… the collector starts a new timeframe on its next cycle.
      </div>
    );
  }

  let high = Math.max(...shown.map((c) => Number(c.high)));
  let low = Math.min(...shown.map((c) => Number(c.low)));
  if (!Number.isFinite(high) || !Number.isFinite(low) || high === low) {
    high += 0.5;
    low -= 0.5;
  }
  const span = high - low;
  const toY = (value: number) => PAD + ((high - value) / span) * (HEIGHT - PAD * 2);
  const step = (WIDTH - PAD * 2) / shown.length;
  const bodyWidth = Math.max(step * 0.6, 2);

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" role="img" aria-label="Price candles">
        {[0, 0.25, 0.5, 0.75, 1].map((part) => (
          <line key={part} x1={0} x2={WIDTH} y1={toY(low + span * part)} y2={toY(low + span * part)} className="grid" />
        ))}
        {shown.map((candle, index) => {
          const open = Number(candle.open);
          const close = Number(candle.close);
          const up = close >= open;
          const x = PAD + index * step + step / 2;
          const yOpen = toY(open);
          const yClose = toY(close);
          const top = Math.min(yOpen, yClose);
          const bodyHeight = Math.max(Math.abs(yClose - yOpen), 1.5);
          return (
            <g key={candle.openTime} className={up ? "up" : "down"}>
              <line x1={x} x2={x} y1={toY(Number(candle.high))} y2={toY(Number(candle.low))} />
              <rect x={x - bodyWidth / 2} y={top} width={bodyWidth} height={bodyHeight} />
            </g>
          );
        })}
      </svg>
      <span className="chart-high">{fmtPrice(String(high), pricePrecision)}</span>
      <span className="chart-low">{fmtPrice(String(low), pricePrecision)}</span>
    </div>
  );
}
