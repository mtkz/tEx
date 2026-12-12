'use client';
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Market } from "../../../shared/api/types";
import type { Ticker } from "../../../shared/types";
import { fmtPrice, prettySymbol } from "../../../shared/format";

type Props = {
  markets: Market[];
  tickers: Record<string, Ticker>;
};

export function BottomTicker({ markets, tickers }: Props) {
  const [paused, setPaused] = useState(false);
  const items = markets.map((m) => {
    const t = tickers[m.symbol];
    const price = t?.last || m.lastPrice;
    const up = m.change24h ? Number(m.change24h) >= 0 : true;
    return { symbol: m.symbol, price, up, precision: m.pricePrecision };
  });

  // Duplicate for seamless loop
  const loop = [...items, ...items];

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-bg/90 backdrop-blur"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="overflow-hidden">
        <div
          className="flex w-max items-center gap-6 py-2 px-4"
          style={{
            animation: paused ? "none" : "ticker-slide 40s linear infinite",
          }}
        >
          {loop.map((it, i) => (
            <Link
              key={`${it.symbol}-${i}`}
              to={`/price/${it.symbol}`}
              className="flex items-center gap-2 whitespace-nowrap text-xs"
            >
              <span className="font-semibold text-text">{prettySymbol(it.symbol)}</span>
              <span className="mono text-muted">{it.price ? fmtPrice(it.price, it.precision) : "–"}</span>
              <span className={it.up ? "text-up" : "text-down"}>{it.up ? "▲" : "▼"}</span>
            </Link>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes ticker-slide {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
