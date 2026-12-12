import CopyBtn from "@/components/elements/CopyBtn";
import { Currency } from "@/queries";
import { formatWithCommas } from "@/utils";
import moment from "moment";
import Image from "next/image";
import { useTranslation } from "react-i18next";

export const DepositHistoryTableCell = (
  columnKey: unknown,
  cellValue: string,
  allData: Record<string, unknown>
) => {

  const { t } = useTranslation('enums');

  {
    switch (columnKey) {
      case "symbol":
        return (
          <div className="flex gap-1.5 items-center">
            <Image
              width={24}
              height={24}
              src={(allData?.currency as Currency)?.iconUrl}
              alt={cellValue}
              className="rounded-full"
            />
            <div className="flex flex-col">
              <span className="text-sm !font-medium">{cellValue}</span>
              <span className="text-xs text-content4-foreground">
                {(allData.currency as Currency).name}
              </span>
            </div>
          </div>
        );
      case "createdAt":
        return (
          <span>
            {moment.unix(+cellValue).local().format("YYYY-MM-DD HH:mm:ss")}
          </span>
        );
      case "amount":
        return <span>{formatWithCommas(+cellValue)}</span>;
      case "network":
        return (cellValue === "INTERNAL" || cellValue === 'BANK') ? t(cellValue.toLowerCase()) : cellValue;
      case "address":
        return cellValue ? (
          <div className="flex items-center max-w-[150px]">
            <span className="truncate">{cellValue}</span>
            <CopyBtn size="text-sm" text={cellValue} />
          </div>
        ) : (
          "--"
        );

      case "hash":
        return cellValue ? (
          <div className="flex items-center max-w-[150px]">
            <span className="truncate">{cellValue}</span>
            <CopyBtn size="text-sm" text={cellValue} />
          </div>
        ) : (
          "--"
        );

      case "status":
        return t(cellValue.toLowerCase());



      default:
        return <span className="text-nowrap">{cellValue}</span>;
    }
  }
};
