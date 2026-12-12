import AddToFavorites from "@/components/elements/addToFavorites/AddToFavorites";
import React, { memo } from "react";
import { Link as HeroLink } from "@heroui/react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useMarketConfigQuery } from "@/queries";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/utils/routes";

const MarketTickersDrawer = dynamic(import("./MarketTickersDrawer"));

interface MarketTickerProps {
  marketPair: string | undefined;
}

const MarketTicker = ({ marketPair }: MarketTickerProps) => {

  const { data: marketConfig } = useMarketConfigQuery({ market: marketPair || '' })

  const { t } = useTranslation('spot')

  return (
    <div className="flex items-center gap-2 shrink-0">
      <AddToFavorites
        favoriteItem={marketPair ? marketPair.toLocaleUpperCase() : "--"}
        size="xl"
        variant="bordered"
      />
      <div className="flex flex-col">
        <div className="flex items-center gap-1">
          <span className="text-xl-semibold">
            {marketPair ? marketPair.replace("_", "/") : "--"}
          </span>

          <MarketTickersDrawer />
        </div>
        <HeroLink showAnchorIcon className="text-xs" href={ROUTES.coinPrice(marketPair?.split('_')[0] || '')} as={Link} target="_blank">
          <div className="space-x-[1px]">
            {
              marketConfig?.name
              ?
              <span>{t('tokenPrice', {coinName: marketConfig?.name})}</span>
              :
              '- -'
            }
          </div>
        </HeroLink>
      </div>
    </div>
  );
};

export default memo(MarketTicker);
