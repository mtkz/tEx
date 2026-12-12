"use client";
import AddToFavorites from "@/components/elements/addToFavorites/AddToFavorites";
import { cn } from "@/lib/utils";
import { formatWithCommas, getBaseAndQuoteFromPair } from "@/utils";
import { ROUTES } from "@/utils/routes";
import { useRouter } from "next/navigation";
import React, { memo } from "react";
import { headerType } from "./MarketTableHeader";
import { RenamedMarketTickerObjT } from "./useMarketTickersMsg";
import { useMarketConfigQuery } from "@/queries";
import { Chip, Tooltip } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { AmountPair } from "@/components/elements/AmountPair";
import Link from "next/link";
import { Icon } from "@iconify/react/dist/iconify.js";
import LinkIcon from '@iconify-icons/solar/link-minimalistic-2-bold';

interface PairRowProps {
  pair: RenamedMarketTickerObjT;
  headerType: headerType;
  scrollRef: React.RefObject<HTMLDivElement | null>;
}

const PairRow = ({ pair, headerType, scrollRef }: PairRowProps) => {
  const name = pair.market.replace("_", "/");
  const change = ((pair.closePrice - pair.openPrice) / pair.openPrice) * 100;
  const isPositive = change >= 0;
  const vol = pair.quoteAmount;

  const { t, i18n:{dir, language} } = useTranslation('markets')

  const { data: marketConfig } = useMarketConfigQuery({ market: pair.market })

  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const scrollTop = scrollRef?.current?.scrollTop || 0;
    sessionStorage.setItem("scrollPos", String(scrollTop));

    router.replace(ROUTES.spotTrade(pair.market), { scroll: false });
  };

  return (
    <Tooltip
      key={pair.market}
      showArrow={true}
      placement={dir(language) === 'ltr' ? "left" : "right"}
      classNames={{
        base: ["before:bg-primary"],
        content: ["rtl:bg-gradient-to-r ltr:bg-gradient-to-l from-primary to-primary-800 dark:to-primary-100", "text-primary-foreground"],
      }}
      content={
        <div className="flex items-center gap-2">
          <AmountPair amountPair={{ amount: pair.closePrice.toString(), currencySymbol: getBaseAndQuoteFromPair(pair.market).quote }} />
          <Link target="_blank" href={ROUTES.spotTrade(pair.market)}>
            <Icon icon={LinkIcon} width={16}/>
          </Link>
        </div>
      }
    >
      <div
        className="grid grid-cols-[auto_auto] justify-between items-center cursor-pointer py-1 hover:bg-default-surface transition-background"
        onClick={handleClick}
      >
        <div className="flex gap-1 text-xs items-center">
          <div
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <AddToFavorites favoriteItem={pair.market ?? "--"} />
          </div>
          <span>{name}</span>
          {marketConfig?.isNoFee && <Chip color="primary" variant="flat" radius="sm" size="sm" classNames={{ content: 'text-body-tiny', base: 'p-0 h-fit' }}>{t('feeZero')}</Chip>}
        </div>

        <div className="grid grid-cols-[auto_auto] gap-6 text-xs font-semibold">
          <div>{pair.closePrice ? formatWithCommas(pair.closePrice) : "--"}</div>
          <div
            className={cn(
              'w-[90px] text-end'
              ,
              headerType === "changes" &&
              `flex items-center justify-end w-[50px] ${isPositive ? "text-success" : "text-danger"}`,
            )}
          >
            {headerType === "changes" ? (
              <span className="direction-ltr">{change.toFixed(2)}%</span>
            ) : (
              <span className="text-end">{formatWithCommas(vol)}</span>
            )}
          </div>
        </div>
      </div>
    </Tooltip>
  );
};

export default memo(PairRow);
