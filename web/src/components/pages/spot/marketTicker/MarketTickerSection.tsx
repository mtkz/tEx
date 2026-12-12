"use client";
import CustomSearch from "@/components/elements/CustomSearch";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import MarketTableHeader, { headerType } from "./MarketTableHeader";
import MarketTabs from "./MarketTabs";
import PairRow from "./PairRow";
import { RenamedMarketTickerObjT } from "./useMarketTickersMsg";
import NoDataDisplay from "@/components/elements/NoDataDisplay";
import { useFavoritesStore } from "@/components/elements/addToFavorites/useFavoriteStore";
import useGetQuotesQuery from "@/queries/public/useGetQuotesQuery";

export interface PairData {
  [key: string]: RenamedMarketTickerObjT;
}

interface MarketTickerSectionProps {
  data: PairData | undefined;
}

const MarketTickerSection = ({ data }: MarketTickerSectionProps) => {
  const { favorites } = useFavoritesStore();
  const [headerType, setHeaderType] = useState<headerType>("changes");
  const [marketType, setMarketType] = useState<string>("favorites");
  const [search, setSearch] = useState("");
  const [activeSortKey, setActiveSortKey] = useState<string | null>(null);
  const [sortedList, setSortedList] = useState<
    RenamedMarketTickerObjT[] | undefined
  >([]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: quotesData } = useGetQuotesQuery();

  useEffect(() => {
    if(!quotesData?.quotes) return
    const firstQuote = Object.keys(quotesData?.quotes)[0]
    setMarketType(firstQuote)
  }, [quotesData?.quotes])

  const filteredByMarket = useMemo(() => {
    return Object.values(data || {}).filter((pair) =>
      marketType === "favorites"
        ? favorites.includes(pair.market)
        : pair.market.endsWith(marketType)
    );
  }, [data, favorites, marketType]);

  const filteredPairs = useMemo(() => {
    return filteredByMarket.filter((pair) =>
      pair.market.toLowerCase().includes(search.toLowerCase())
    );
  }, [filteredByMarket, search]);

  const listToRender = activeSortKey ? sortedList : filteredPairs;

  const searchHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const handleSort = useCallback(
    (items: RenamedMarketTickerObjT[] | undefined) => {
      setSortedList(items);
    },
    []
  );

  // Restore scroll position on mount
  useEffect(() => {
    const saved = sessionStorage.getItem("scrollPos");
    if (scrollRef.current && saved) {
      scrollRef.current.scrollTop = parseInt(saved, 10);
    }
  }, []);

  return (
    <div
      ref={scrollRef}
      className="absolute inset-0 table-scrollbar overflow-y-auto px-3 pb-3"
    >
      <div className="space-y-4 sticky top-0 bg-content1 py-3">
        <CustomSearch onSearch={searchHandler} searchValue={search} />
        <MarketTabs
          marketType={marketType}
          onChange={(tab) => setMarketType(tab.toString())}
          quotesData={quotesData}
        />
        <MarketTableHeader
          headerType={headerType}
          onHeaderToggle={() =>
            setHeaderType((prev) => (prev === "changes" ? "vol" : "changes"))
          }
          activeSortKey={activeSortKey}
          onActiveSortChange={setActiveSortKey}
          onSort={handleSort as (items: unknown) => void}
          filteredPairs={filteredPairs}
        />
      </div>
      <div className="grid grid-cols-1 gap-1 mt-2">
        {listToRender?.length ? (
          listToRender.map((pair) => (
            <PairRow
              key={pair.market}
              pair={pair}
              headerType={headerType}
              scrollRef={scrollRef}
            />
          ))
        ) : (
          <div className="pt-12">
            <NoDataDisplay height="48" width="48" labelStyle="text-sm" />
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketTickerSection;
