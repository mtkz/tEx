"use client";
import MarketTickerSection from "./MarketTickerSection";
import { useMarketTickersMsg } from "./useMarketTickersMsg";

const MarketTickerWrapper = () => {
  const data = useMarketTickersMsg();

  return <MarketTickerSection data={data} />;
};

export default MarketTickerWrapper;
