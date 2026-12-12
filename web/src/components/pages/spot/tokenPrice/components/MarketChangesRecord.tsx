"use client";
import RecordData from "@/components/elements/RecordData";
import { cn } from "@/lib/utils";
import { useMarketConfigQuery } from "@/queries";
import { formatWithCommas, truncateToPrecision } from "@/utils";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

type changePriceT = {
  absoluteChange: number;
  percentageChange: number;
};

type ChangeState = "positive" | "negative" | "none";

interface MarketChangesRecordProps {
  openPrice: number | undefined;
  closePrice: number | undefined;
  market: string;
}

const MarketChangesRecord = ({
  closePrice,
  openPrice,
  market,
}: MarketChangesRecordProps) => {

  const { t } = useTranslation('spot')

  const changeData = useMemo<changePriceT | null>(() => {
    if (!openPrice || !closePrice) return null;

    const absoluteChange = +closePrice - +openPrice;
    const percentageChange = (absoluteChange / +openPrice) * 100;

    return {
      absoluteChange,
      percentageChange,
    };
  }, [openPrice, closePrice]);

  const { data: marketConfig } = useMarketConfigQuery({ market });

  const changeState: ChangeState = useMemo(() => {
    if (!changeData) return "none";
    if (changeData.absoluteChange > 0) return "positive";
    if (changeData.absoluteChange < 0) return "negative";
    return "none";
  }, [changeData]);

  const changesColor = useMemo(() => {
    switch (changeState) {
      case "positive":
        return "text-success";
      case "negative":
        return "text-danger";
      default:
        return "";
    }
  }, [changeState]);

  return (
    <RecordData
      orientation="col"
      label={t("24hChanges")}
      isSlot
      styles={{ base: "w-fit" }}
      slot={
        <div className={cn(changesColor, 'flex gap-1 whitespace-nowrap')}>
          <span className="direction-ltr">
            {changeData
              ? formatWithCommas(
                truncateToPrecision(
                  changeData.absoluteChange,
                  marketConfig?.pricePrecision ?? 2
                )
              )
              : "--"}
          </span>
          <div className="flex rtl:flex-row-reverse items-center">
            {changeData
              ? (
                <>
                  <span>{changeState === "positive" ? "+" : changeState === "negative" ? "-" : ""}</span>
                  <span>{Math.abs(changeData.percentageChange).toFixed(2)}%</span>
                </>
              )
              : "--"}
          </div>
        </div>
      }
    />
  );
};

export default MarketChangesRecord;
