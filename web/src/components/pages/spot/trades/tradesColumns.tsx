import { Side, Trade } from "@/queries";
import { formatWithCommas, getBaseAndQuoteFromPair } from "@/utils";
import classNames from "classnames";
import moment from "moment";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";

export const useTradesColumns = (market: string) => {
  const { t } = useTranslation("spot");
  const { base, quote } = getBaseAndQuoteFromPair(market);

  const renderCell = useCallback((row: Trade, columnKey: keyof Trade) => {
    const cellValue = row[columnKey];
    switch (columnKey) {
      case "time":
        return (
          <span className="text-xs text-content4-foreground">
            {moment.unix(Number(cellValue)).local().format("HH:mm:ss")}
          </span>
        );
      case "price":
        return (
          <span
            className={classNames(
              {
                "text-success": row.side === Side.buy,
                "text-danger": row.side === Side.sell,
              },
              "text-xs  "
            )}
          >
            {formatWithCommas(cellValue)}
          </span>
        );
      case "amount":
        return (
          <span className="text-xs text-content4-foreground inline-block lg:min-w-[50px] min-w-[30px]">
            {formatWithCommas(cellValue)}
          </span>
        );
    }
  }, []);

  return {
    columns: [
      { key: "time", label: t("time") },
      { key: "price", label: `${t("price")} (${quote})` },
      { key: "amount", label: `${t("amount")} (${base})` },
    ],
    renderCell,
  };
};
