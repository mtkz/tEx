'use client';
import { fmtPrice, fmtVolume, prettySymbol } from "../shared/format";
import type { Ticker } from "../shared/types";

type Props = {
  symbols: string[];
  tickers: Record<string, Ticker>;
  selected: string;
  onSelect: (symbol: string) => void;
};

export function PairList({ symbols, tickers, selected, onSelect }: Props) {
  return (
    <ul className="pairs">
      {symbols.map((symbol) => {
        const ticker = tickers[symbol];
        return (
          <li key={symbol}>
            <button
              type="button"
              className={symbol === selected ? "pair selected" : "pair"}
              onClick={() => onSelect(symbol)}
            >
              <span className="pair-name">{prettySymbol(symbol)}</span>
              <span className="pair-price">{ticker ? fmtPrice(ticker.last) : "–"}</span>
              <span className="pair-volume">{ticker ? `${fmtVolume(ticker.quoteVolume24h)} / 24h` : "no ticker"}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
