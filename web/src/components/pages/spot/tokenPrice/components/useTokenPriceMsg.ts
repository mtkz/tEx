import { useMemo } from "react";
import { RenamedMarketTickerObjT, useMarketTickersMsg } from "../../marketTicker/useMarketTickersMsg";

interface UseTokenPriceMsgProps {
  marketURL: string;
}

export default function useTokenPriceMsg({ marketURL }: UseTokenPriceMsgProps) {
  const data = useMarketTickersMsg();

  const market = useMemo<RenamedMarketTickerObjT | null>(() => {
    if (!data) return null;

    const formattedName = marketURL.replace("-", "_").toUpperCase();
    const marketInfo = data[formattedName];

    if (!marketInfo) return null;

    return marketInfo
  }, [data, marketURL]);

  return { market };
}