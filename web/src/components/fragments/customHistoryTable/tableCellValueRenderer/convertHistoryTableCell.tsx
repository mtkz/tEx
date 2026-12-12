import { AmountPair } from "@/components/elements/AmountPair";
import { formatTimestamp, formatWithCommas } from "@/utils";
import { useTranslation } from "react-i18next";

const ConvertHistoryTableCell = (
  columnKey: unknown,
  cellValue: string,
  allData: Record<string, unknown>
) => {
  const { t } = useTranslation("table");
  {
    switch (columnKey) {
      case "createdAt":
        return formatTimestamp(Number(cellValue));
      case "consumeAmount":
        return (
          <AmountPair amountPair={{ amount: cellValue, currencySymbol: allData.consumeSymbol as string }} />
        );
      case "receivedAmount":
        return (
          <AmountPair amountPair={{ amount: cellValue, currencySymbol: allData.receivedSymbol as string }} />
        );
      case "rate":
        return (
          <div className='flex items-center gap-1 rtl:flex-row-reverse rtl:justify-end'>
            <div className='flex gap-0.5 rtl:flex-row-reverse'>
              <span>1</span>
              <span>{allData.consumeSymbol as string}</span>
            </div>
            <span>~</span>
            <div className='flex gap-0.5 rtl:flex-row-reverse'>
              <span>{formatWithCommas(cellValue)}</span>
              <span>{allData.receivedSymbol as string}</span>
            </div>
          </div>
        );
      case "id":
        return cellValue;

      case "status":
        return t("succeed");

      default:
        return <span className="text-nowrap">{cellValue}</span>;
    }
  }
};

export default ConvertHistoryTableCell;
