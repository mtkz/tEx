import AddToFavorites from "@/components/elements/addToFavorites/AddToFavorites";
import { StatisticsIcon } from "@/components/icons";
import { formatWithCommas, getBaseAndQuoteFromPair } from "@/utils";
import { ROUTES } from "@/utils/routes";
import { Checkbox } from "@heroui/react";
import classNames from "classnames";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { ModifiedTicker } from "../hooks/useFilterMarkets";
import DetailIcon from "@iconify-icons/solar/document-outline";
import { Icon } from "@iconify/react/dist/iconify.js";
import { CustomButton } from "@/components/elements/CustomButton";

interface Params {
  isSelectable?: boolean;
  selectedItems?: string[];
  onSelectionChange?: (value: string) => void;
}

type Row = keyof Omit<ModifiedTicker, "tags">;

export const useSpotMarketColumns = ({
  isSelectable,
  selectedItems,
  onSelectionChange,
}: Params) => {
  const { t } = useTranslation("markets");
  const columns = [
    { key: "market", label: t("name"), isSortable: true },
    { key: "close", label: t("price"), isSortable: true },
    { key: "change", label: t("change"), isSortable: true },
    { key: "high", label: t("24h-high"), isSortable: false },
    { key: "low", label: t("24h-low"), isSortable: false },
    { key: "volume", label: t("24h-vol"), isSortable: true },
    { key: "action", label: t("action"), isSortable: false },
  ];
  // Accept columnKey as string to allow custom columns like "action"
  const renderCell = (row: ModifiedTicker, columnKey: Row | "action") => {
    if (columnKey === "action") {
      const { base } = getBaseAndQuoteFromPair(row.market);
      return (
        <div className="flex items-center gap-4">
          <CustomButton size="md" as={Link} isIconOnly variant="light" href={ROUTES.spotTrade(row.market)} title={t('spotTrade')}>
            <StatisticsIcon width={20} height={20}/>
          </CustomButton>
          <CustomButton size="md" as={Link} isIconOnly variant="light" href={ROUTES.coinPrice(base)} title={t('details')}>
            <Icon icon={DetailIcon} width={20}/>
          </CustomButton>
        </div>
      );
    }

    let cell: ModifiedTicker[Row] | undefined;
    if (
      columnKey === "market" ||
      columnKey === "close" ||
      columnKey === "change" ||
      columnKey === "high" ||
      columnKey === "low" ||
      columnKey === "volume"
    ) {
      cell = row[columnKey];
    }

    switch (columnKey) {
      case "market":
        const marketStr = cell as string;
        const { base, quote } = getBaseAndQuoteFromPair(marketStr);
        return (
          <div className="flex items-center gap-0.5">
            <Checkbox
              classNames={{
                wrapper: "border-default-500 border",
              }}
              className={classNames({
                block: isSelectable,
                hidden: !isSelectable,
              })}
              isSelected={selectedItems?.includes(marketStr)}
              onValueChange={() => onSelectionChange?.(marketStr)}
            />
            {!isSelectable && <AddToFavorites favoriteItem={marketStr} />}
            <div>
              <span className="text-sm !font-semibold">{base}</span>
              <span className="text-xs text-content4-foreground">/{quote}</span>
            </div>
          </div>
        );
      case "close":
        return (
          <div className="flex flex-col ">
            <span className="text-sm !font-semibold">
              {cell ? formatWithCommas(cell) : ""}
            </span>

            <span className="text-sm text-content4-foreground">
              ${cell ? formatWithCommas(cell) : ""}
            </span>
          </div>
        );

      case "change":
        const change = cell as number;
        return (
          <div
            className={classNames("text-sm", {
              "text-danger": change < 0,
              "text-success": change >= 0,
            })}
          >
            {change.toFixed(2)}%
          </div>
        );

      case "high":
        return (
          <span className="text-sm">{cell ? formatWithCommas(cell) : ""}</span>
        );
      case "low":
        return (
          <span className="text-sm">{cell ? formatWithCommas(cell) : ""}</span>
        );
      case "volume":
        return (
          <span className="text-sm">{cell ? formatWithCommas(cell) : ""}</span>
        );
      default:
        return null;
    }
  };

  return { columns, renderCell };
};
