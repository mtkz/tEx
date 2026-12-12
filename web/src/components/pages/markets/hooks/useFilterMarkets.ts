import { useFavoritesStore } from "@/components/elements/addToFavorites/useFavoriteStore";
import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  RenamedMarketTicker,

} from "../../spot/marketTicker/useMarketTickersMsg";
import { Ticker, useMarketTickersQuery } from "@/queries";
import { useSearchParams } from "next/navigation";

interface Params {
  data?: RenamedMarketTicker;
}

export interface ModifiedTicker extends Ticker {
  change?: number;
  chart?: string
}

export interface ModifiedTickerObj {
  [key: string]: ModifiedTicker;
}

export const useFilterMarkets = ({ data }: Params) => {
  const [filteredData, setFilteredData] = useState<ModifiedTickerObj>({});
  const [searchValue, setSearchValue] = useState("");
  const [favData, setFavData] = useState<ModifiedTickerObj>({});
  const { favorites } = useFavoritesStore();
  const { data: staticData } = useMarketTickersQuery();
  const { tickers } = staticData || {}
  const params = useSearchParams()
  const tag = params.get("tag")


  useEffect(() => {
    if (!tickers) {
      setFilteredData({});
      return;
    }

    const withChange = Object.fromEntries(
      Object.entries(tickers)
        .filter(([key, value]) =>
          key.toLowerCase().includes(searchValue.toLowerCase()) && (tag ? value.tags.find(item => item.slug.toLowerCase() === tag.toLowerCase()) : true)
        )
        .map(([key, row]) => {
          const change =
            +row.open !== 0
              ? ((+row.close - +row.open) / +row.open) * 100
              : 0;
          return [key, { ...row, change }];
        })
    );

    setFilteredData(withChange);
  }, [tickers, searchValue, tag]); // ✅ both

  useEffect(() => {
    if (!tickers) {
      setFavData({});
      return;
    }
    const tempFav: ModifiedTickerObj = {};
    Object.entries(filteredData).forEach(([key, row]) => {
      const change =
        +row.open !== 0
          ? ((+row.close - +row.open) / +row.open) * 100
          : 0;
      if (favorites.includes(key)) {
        tempFav[key] = { ...row, change };
      }
    });
    setFavData(tempFav);
  }, [favorites, filteredData]);

  useEffect(() => {
    if (!data) return;

    setFilteredData(prev => {
      const newData = { ...prev };
      Object.entries(data).forEach(([key, row]) => {
        if (newData[key]) {
          const change =
            row.openPrice !== 0
              ? ((row.closePrice - row.openPrice) / row.openPrice) * 100
              : 0;
          newData[key] = { ...newData[key], change, close: row.closePrice.toString(), high: row.high.toString(), low: row.low.toString(), market: row.market, open: row.openPrice.toString(), quoteVolume: row.quoteAmount.toString(), volume: row.volume.toString() };
        }
      })
      return newData;
    })
  }, [data])


  const allFavMarkets = useMemo(
    () => Object.values(favData ?? {}).map((item) => item.market),
    [favData]
  );

  const filterBySearch = useCallback((val: string) => {
    setSearchValue(val);
  }, []);

  return { searchValue, filterBySearch, allFavMarkets, filteredData, favData };
};
