"use client";

import { useMarketTickersMsg } from "../../spot/marketTicker/useMarketTickersMsg";

import { useState } from "react";
import MarketSearch from "../components/MarketSearch";
import MarketsTable from "../components/MarketsTable";
import MarketsTabs from "../components/MarketsTabs";
import { useFilterMarkets } from "../hooks/useFilterMarkets";
import SpotTags from "./SpotTags";

const SpotMarket = () => {
  const data = useMarketTickersMsg();
  const { filterBySearch, filteredData, searchValue } = useFilterMarkets({
    data,
  });
  const [selectedItems, setSelectedItems] = useState<string[]>([]);


  return (
    <>
      <div className="flex flex-col gap-4 w-full">
        <div className="w-full flex items-center justify-between">
          <MarketsTabs />

          <MarketSearch value={searchValue} onChange={filterBySearch} />
        </div>

        <SpotTags />

        <MarketsTable
          data={filteredData}
          selectedItems={selectedItems}
          setSelectedItems={setSelectedItems}
        />
      </div>
    </>
  );
};

export default SpotMarket;
