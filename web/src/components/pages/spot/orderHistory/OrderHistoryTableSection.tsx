"use client";

import { Tab, Tabs } from "@heroui/react";
import { useState } from "react";

import HideOtherPairs from "../../../fragments/customHistoryTable/HideOtherPairs";
import OrderHistoryTable, {
  TradeHistoryType,
} from "../../../fragments/customHistoryTable/OrderHistoryTable";
import { DeleteOrderBtn } from "./DeleteOrderBtn";
import { useTabConfig } from "./useTabConfigs";

const OrderHistoryTableSection = ({ market }: { market: string }) => {
  const [selectedTab, setSelectedTab] = useState<TradeHistoryType>("OPEN");

  const tabConfig = useTabConfig("trade");

  return (
    <div className="flex flex-col gap-4  h-full">
      <div className="flex items-center justify-between gap-6 border-b border-divider px-3 pt-3">
        <Tabs
          aria-label="OrderHistoryTabs"
          selectedKey={selectedTab}
          variant="underlined"
          color="primary"
          size="lg"
          onSelectionChange={(key) => setSelectedTab(key as TradeHistoryType)}
          classNames={{
            tabList: "gap-4 w-full relative rounded-none p-0",
            cursor: "w-full bg-primary",
            tab: "max-w-fit px-0 ",
          }}
        >
          {Object.entries(tabConfig.tabs).map(([key, config]) => (
            <Tab key={key} title={config?.title} />
          ))}
        </Tabs>

        <div className="flex items-center gap-6">
          <DeleteOrderBtn />

          <HideOtherPairs />
        </div>
      </div>

      <OrderHistoryTable
        selectedTab={selectedTab}
        market={market}
        type="trade"
      />
    </div>
  );
};

export default OrderHistoryTableSection;
