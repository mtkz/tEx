"use client";
import CustomScrollButtons from "@/components/elements/CustomScrollButtons";
import RecordData from "@/components/elements/RecordData";
import { formatWithCommas } from "@/utils";
import { useRef } from "react";
import { useTranslation } from "react-i18next";

interface DetailTokenPriceProps {
  highPrice: number | undefined;
  lowPrice: number | undefined;
  quoteTokenVol: number | undefined;
  baseTokenVol: number | undefined;
  marketPair: string | undefined;
}

const DetailTokenPrice = ({
  baseTokenVol,
  highPrice,
  lowPrice,
  marketPair,
  quoteTokenVol,
}: DetailTokenPriceProps) => {
  const tokenPair = marketPair && marketPair.split("_");
  const [baseToken, quoteToken] = tokenPair ? tokenPair : ["--", "--"];

  const scrollableElementRef = useRef<HTMLDivElement>(null);

  const {t} = useTranslation('spot')

  return (
    <div className="flex justify-between relative mx-3 overflow-hidden">
      <CustomScrollButtons
        scrollableElement={scrollableElementRef}
        direction="start"
      />
      <div
        className="flex gap-4 scrollable-horizontal"
        ref={scrollableElementRef}
      >
        <RecordData
          orientation="col"
          label={t("24hHigh")}
          styles={{ base: "w-fit" }}
          value={highPrice ? formatWithCommas(highPrice) : "--"}
        />
        <RecordData
          orientation="col"
          label={t("24hLow")}
          styles={{ base: "w-fit" }}
          value={lowPrice ? formatWithCommas(lowPrice) : "--"}
        />
        <RecordData
          orientation="col"
          label={t(`24hVol`, {coinSymbol: baseToken})}
          styles={{ base: "w-fit" }}
          value={baseTokenVol ? formatWithCommas(baseTokenVol) : "--"}
        />
        <RecordData
          orientation="col"
          label={t(`24hVol`, {coinSymbol: quoteToken})}
          styles={{ base: "w-fit" }}
          value={quoteTokenVol ? formatWithCommas(quoteTokenVol) : "--"}
        />
      </div>
      <CustomScrollButtons
        scrollableElement={scrollableElementRef}
        direction="end"
      />
    </div>
  );
};

export default DetailTokenPrice;
