import React, { memo } from "react";
import { OrderBookDistribution } from "./useOrderBookMsg";

interface Props {
  distribution?: OrderBookDistribution;
}

const OrderDistribution = ({ distribution }: Props) => {
  // Calculate width percentage for trapezoids
  if (!distribution) {
    return null;
  }
  const trapezoidWidthBuy = `${distribution.buyPortion}%`;
  const trapezoidWidthSell = `${distribution.sellPortion}%`;

  return (
    <div className="flex flex-col">
      <div className="flex">
        <div
          className="trapezoid bg-success h-1"
          style={{
            width: trapezoidWidthBuy,
          }}
        />
        <div className="w-0.5 rotate-45 h-3 -translate-y-1 bg-background"></div>
        <div
          className="trapezoid bg-danger h-1"
          style={{
            width: trapezoidWidthSell,
          }}
        />
      </div>
      <div className="flex justify-between text-xs -translate-y-1">
        <span className="text-success">
          {distribution.buyPortion.toFixed(2)}%
        </span>
        <span className="text-danger">
          {distribution.sellPortion.toFixed(2)}%
        </span>
      </div>
    </div>
  );
};

export default memo(OrderDistribution);
