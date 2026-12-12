"use client";

import { useMarketTickersMsg } from "../../spot/marketTicker/useMarketTickersMsg";

import { useState } from "react";
import { DisplayModes } from "../components/DisplayMode";
import EmptyState from "../components/EmptyState";
import MarketSearch from "../components/MarketSearch";
import MarketsTable from "../components/MarketsTable";
import MarketsTabs from "../components/MarketsTabs";
import { useFilterMarkets } from "../hooks/useFilterMarkets";
import EditFavorites from "./EditFavorites";

const Favorites = () => {
  const data = useMarketTickersMsg();

  const { allFavMarkets, filterBySearch, favData, searchValue } =
    useFilterMarkets({ data });

  const [displayMode, setDisplayMode] = useState<DisplayModes>(
    DisplayModes.list
  );
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showEdit, setShowEdit] = useState<boolean>(false);

  const hasFavorites = favData ? Object.values(favData).length > 0 : !!favData;

  function handleSelectAll(val: boolean) {
    if (val) setSelectedItems(allFavMarkets);
    else {
      setSelectedItems([]);
    }
  }

  return (
    <div className="space-y-4 w-full">
      <div className="w-full flex items-center justify-between">
        <MarketsTabs />

        <MarketSearch value={searchValue} onChange={filterBySearch} />
      </div>

      <EditFavorites
        displayMode={displayMode}
        setDisplayMode={setDisplayMode}
        showEdit={showEdit}
        setShowEdit={setShowEdit}
        isAllSelected={
          allFavMarkets.length > 0 &&
          allFavMarkets.every((market) => selectedItems.includes(market))
        }
        onSelectionchange={handleSelectAll}
        selectedItems={selectedItems}
      />
      {!hasFavorites && (
        <div className="w-full flex justify-center items-center p-32 ">
          <EmptyState />
        </div>
      )}

      {displayMode === DisplayModes.list && hasFavorites && (
        <MarketsTable
          selectedItems={selectedItems}
          setSelectedItems={setSelectedItems}
          data={favData}
          isSelectable={showEdit}
        />
      )}
    </div>
  );
};

export default Favorites;
