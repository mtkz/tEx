import ViewModalTPSL from "@/components/fragments/customHistoryTable/ViewModalTPSL";
import { cn } from "@/lib/utils";
import { formatTimestamp } from "../../../../utils/formatTimestamp";
import { formatWithCommas } from "../../../../utils/formatWithCommas";
import { getBaseAndQuoteFromPair } from "../../../../utils/getBaseAndQuoteFromPair";
import { toBoolean } from "../../../../utils/toBoolean";
import PairDivider from "./pairDivider";
import { useTranslation } from "react-i18next";

export default function OrderHistoryTableCell(
  columnKey: unknown,
  cellValue: string,
  allData: Record<string, unknown>
) {

  const { t } = useTranslation('enums');

  if (!cellValue && columnKey !== "filledPercentage") {
    return <div>--</div>;
  } else {
    switch (columnKey) {
      case "market":
        return <PairDivider value={cellValue} />;
      case "createdAt":
        return formatTimestamp(Number(cellValue));
      case "side":
        return (
          <span
            className={cn(cellValue === "BUY" ? "text-success" : "text-danger")}
          >
            {t(cellValue.toLowerCase())}
          </span>
        );
      case "status":
        return t(cellValue.toLowerCase());
      case "type":
        return t(cellValue.toLowerCase());
      case "hasTpsl":
        return toBoolean(cellValue) ? <ViewModalTPSL /> : "--";
      case "filledPercentage":
        return `${cellValue || "0.00"}%`;
      case "total":
        const valuePair = `${cellValue}_${getBaseAndQuoteFromPair(typeof allData?.market === "string" ? allData?.market : "").quote}`;
        return <PairDivider value={valuePair} />;
      case "status":
        return cellValue.replaceAll("_", " ");
      case "price":
        return formatWithCommas(+cellValue);
      case "quantity":
        return formatWithCommas(+cellValue);
      default:
        return <span className="text-nowrap">{cellValue}</span>;
    }
  }
}
