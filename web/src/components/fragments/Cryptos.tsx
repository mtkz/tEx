"use client";

import { Currency, useCurrenciesQuery } from "@/queries";
import { Autocomplete, AutocompleteItem } from "@heroui/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

interface Props {
  onChange: (value: string | number | null) => void;
  symbol?: string | number | null;
}

const Cryptos = ({ onChange, symbol }: Props) => {
  const { t } = useTranslation("dashboard");
  const { data } = useCurrenciesQuery();
  const [currencies, setCurrencies] = useState<Currency[]>([]);

  useEffect(() => {
    if (data) {
      // Create a Set to filter unique markets based on the slug
      const uniqueSymbols = new Set(data.currencies.map((cur) => cur.symbol));
      const uniqueCurrencies = Array.from(uniqueSymbols)
        .map((symbol) => data.currencies.find((cur) => cur.symbol === symbol))
        .filter((symbol): symbol is Currency => symbol !== undefined);

      setCurrencies(uniqueCurrencies);
    }
  }, [data]);

  if (!currencies.length) {
    return null;
  }

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-default-600 text-start">{t("crypto")}</span>
      <Autocomplete
        selectedKey={symbol}
        className="w-[180px] h-[40px]"
        radius="lg"
        placeholder={t("all")}
        listboxProps={{
          emptyContent: t('selectableList.empty'),
        }}
        onSelectionChange={(value) => {
          onChange(value);
        }}
      >
        {currencies.map((item) => (
          <AutocompleteItem key={item.symbol}>{item.symbol}</AutocompleteItem>
        ))}
      </Autocomplete>
    </div>
  );
};

export default Cryptos;
