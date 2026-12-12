"use client";

import { MarketConfig, useMarketsQuery } from "@/queries";
import { Autocomplete, AutocompleteItem } from "@heroui/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

interface Props {
  onChange: (value: string | number | null) => void;
  market?: string | number | null;
}

const TradingPairs = ({ onChange, market }: Props) => {
  const { t } = useTranslation("dashboard");
  const { data } = useMarketsQuery();
  const [markets, setMarkets] = useState<MarketConfig[]>([]);

  useEffect(() => {
    if (data) {
      // Create a Set to filter unique markets based on the slug
      const uniqueSlugs = new Set(data.markets.map((market) => market.slug));
      const uniqueMarkets = Array.from(uniqueSlugs)
        .map((slug) => data.markets.find((market) => market.slug === slug))
        .filter((market): market is MarketConfig => market !== undefined);

      setMarkets(uniqueMarkets);
    }
  }, [data]);

  if (!markets.length) {
    return null;
  }

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-default-600 text-start">{t("trading-pairs")}</span>
      <Autocomplete
        selectedKey={market}
        className="w-[180px] h-[40px]"
        radius="lg"
        placeholder={t("all-pairs")}
        onSelectionChange={(value) => {
          onChange(value);
        }}
      >
        {markets.map((item) => (
          <AutocompleteItem key={item.slug}>
            {`${item.base}/${item.qoute}`}
          </AutocompleteItem>
        ))}
      </Autocomplete>
    </div>
  );
};

export default TradingPairs;
