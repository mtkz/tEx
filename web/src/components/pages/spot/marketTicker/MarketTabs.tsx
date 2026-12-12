'use client'
import { CustomTabs, Tab } from "@/components/elements";
import CustomScrollButtons from "@/components/elements/CustomScrollButtons";
import { quotesQueryResponseI } from "@/queries/public/useGetQuotesQuery";
import { Chip } from "@heroui/react";
import React, { ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

interface MarketTabsProps {
  marketType: string | null;
  onChange: (key: string | number) => void;
  quotesData?: quotesQueryResponseI
}

type QuoteItem = Record<string, unknown> & {
  key: string
  title: string | ReactNode
}

const MarketTabs = ({ marketType, onChange, quotesData }: MarketTabsProps) => {

  const scrollableElementRef = useRef<HTMLDivElement>(null);

  const [modifiedDataSchema, setModifiedDataSchema] = useState<QuoteItem[]>([])

  const { t } = useTranslation('markets')

  useEffect(() => {
    const quotes = quotesData?.quotes

    if (!quotes) {
      setModifiedDataSchema([])
      return
    }
    
    const newData = Object.entries(quotes).map(([key, value]) => ({
      key,
      title: value.zeroFees
        ? (
          <div className="flex items-center gap-2 relative">
            <span>{key}</span>
            <Chip color="primary" variant="flat" radius="sm" size="sm">{t('feeZero')}</Chip>
          </div>
        )
        : key,
      ...value
    }))

    setModifiedDataSchema(newData)

  }, [quotesData?.quotes])

  const items: Tab[] = [
    { key: "favorites", title: t("favorites") },
    ...modifiedDataSchema
  ];

  return (
    <div className="relative overflow-hidden">
      <CustomScrollButtons
        scrollableElement={scrollableElementRef}
        direction="start"
      />
      <CustomTabs
        ref={scrollableElementRef}
        items={items}
        variant="underlined"
        selectedKey={marketType}
        onChange={onChange}
        classNames={{
          tab: 'px-2'
        }}
      />
      <CustomScrollButtons
        scrollableElement={scrollableElementRef}
        direction="end"
      />
    </div>
  );
};

export default MarketTabs;
