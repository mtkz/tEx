"use client";
import { useEffect } from "react";
import DetailTokenPrice from "./components/DetailTokenPrice";
import LastTokenPrice from "./components/LastTokenPrice";
import MarketChangesRecord from "./components/MarketChangesRecord";
import MarketTicker from "./components/MarketTicker";
import useTokenPriceMsg from "./components/useTokenPriceMsg";
import { useTranslation } from "react-i18next";
import { formatWithCommas } from "@/utils";

interface TokenPriceSectionProps {
  marketURL: string;
}

const TokenPriceSection = ({ marketURL }: TokenPriceSectionProps) => {
  const { market } = useTokenPriceMsg({ marketURL });

  const { t } = useTranslation('head')

  useEffect(() => {
    if (!market) return;

    const title = t("spotTradePage.title", {
      market: market.market.replace("_", ""),
      marketPrice:  formatWithCommas(market.closePrice.toString()),
    });

    document.title = title;
  }, [market, t]);

  return (
    <div className="flex items-center gap-4">
      <MarketTicker marketPair={market?.market} />
      <LastTokenPrice closePrice={market?.closePrice} />
      <MarketChangesRecord
        closePrice={market?.closePrice}
        openPrice={market?.openPrice}
        market={marketURL}
      />
      <DetailTokenPrice
        baseTokenVol={market?.volume}
        highPrice={market?.high}
        lowPrice={market?.low}
        marketPair={market?.market}
        quoteTokenVol={market?.quoteAmount}
      />
    </div>
  );
};

export default TokenPriceSection;
