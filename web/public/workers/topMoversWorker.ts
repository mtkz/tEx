import { ModifiedTickerObj } from "@/components/pages/markets/hooks/useFilterMarkets";

self.onmessage = function (e) {
  if (!e.data) {
    return;
  }
  const tickers = Object.values(e.data as ModifiedTickerObj).map((ticker) => {
    const changePercent =
      ((+ticker.close - +ticker.open) / +ticker.open) * 100;
    return { ...ticker, changePercent };
  });

  // Top Gainers (highest % change)
  const topGainers = [...tickers].sort(
    (a, b) => b.changePercent - a.changePercent
  ).slice(0, 3);

  // Top Losers (lowest % change)
  const topLosers = [...tickers].sort(
    (a, b) => a.changePercent - b.changePercent
  ).slice(0, 3);

  // Top Volumes (highest quote amount)
  const topVolumes = [...tickers].sort((a, b) => +b.quoteVolume - +a.quoteVolume).slice(0, 3);

  self.postMessage({
    topGainers,
    topLosers,
    topVolumes,
  });
};
