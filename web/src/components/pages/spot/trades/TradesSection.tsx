import React from "react";
import MarketTrades from "./MarketTrades";

interface Props {
  market: string;
}

const TradesSection = ({ market }: Props) => {
  const marketUpperCase = market.toUpperCase();
  return (
    <div className="overflow-auto flex-1 table-scrollbar px-3 pb-3 absolute inset-0">
      <MarketTrades market={marketUpperCase} />
    </div>
  );
};

export default TradesSection;
