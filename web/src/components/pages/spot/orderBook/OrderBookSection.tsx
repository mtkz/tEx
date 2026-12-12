"use client";

import { CustomDropdown } from "@/components/elements";
import { useMarketConfigQuery } from "@/queries";
import { getPrecisionFromGroup } from "@/utils/getPrecisionFromGroup";
import { useCallback, useMemo, useState } from "react";
import { Side } from "./components/AsksBidsButton";
import AsksBidsFilter from "./components/AsksBidsFilter";
import OrderBook from "./components/OrderBook";

interface Props {
  market?: string;
}

const OrderBookSection = ({ market = "BTC_USDT" }: Props) => {
  const [side, setSide] = useState<Side>(Side.both);
  const [selectedKeys, setSelectedKeys] = useState<(number | string)[]>([]);
  const { data: marketConfig } = useMarketConfigQuery({ market });

  const groupingSteps = useMemo(() => {
    if (marketConfig?.decimalSteps.length) {
      setSelectedKeys([marketConfig?.decimalSteps[0]]);
      return marketConfig?.decimalSteps.map((step) => ({
        key: step,
        title: step.toString(),
      }));
    }
    return [];
  }, [marketConfig]);

  const handleChangeSide = useCallback((side: Side) => {
    setSide(side);
  }, []);

  const pricePrecision = useMemo(() => {
    return getPrecisionFromGroup(+selectedKeys[0]);
  }, [selectedKeys]);

  return (
    <div className="flex flex-col gap-3 absolute inset-0">
      <div className=" flex items-center gap-4 flex-shrink-0 p-3 ">
        <AsksBidsFilter onChange={handleChangeSide} />

        <CustomDropdown
          items={groupingSteps}
          onChange={setSelectedKeys}
          selectedKeys={selectedKeys}
        />
      </div>

      <OrderBook
        groupSize={selectedKeys[0] as number}
        side={side}
        market={market}
        pricePrecision={pricePrecision}
      />
    </div>
  );
};

export default OrderBookSection;
