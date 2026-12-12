"use client";

import CustomLoading from "@/components/elements/CustomLoading";
import { Trade } from "@/queries";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@heroui/react";
import { useMemo } from "react";
import { usePriceStore } from "../priceStore";
import { useTradesColumns } from "./tradesColumns";
import { useMarketTradesData } from "./useMarketTradesData";
import { cn } from "@/lib/utils";

interface Props {
  market: string;
}
const MarketTrades = ({ market }: Props) => {
  const data = useMarketTradesData(market);
  const { setSyncedPrice } = usePriceStore();

  const { columns, renderCell } = useTradesColumns(market);

  const className = useMemo(
    () => ({
      wrapper: ["bg-transparent", "border-none", "shadow-none", "p-0"],
      th: [
        "bg-transparent",
        "text-content4",
        "border-divider",
        "text-xs",
        "p-0",
        "h-5",
      ],
      td: ["h-4", "p-0"],
    }),
    []
  );

  if (!data || !data.length) {
    return (
      <div className="flex w-full h-full justify-center items-center">
        <CustomLoading />
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 text-xs text-content4 sticky top-0 z-20 dark:bg-default bg-white py-3">
        {columns.map((col) => (
          <span
            key={col.key}
            className={cn("text-start", col.key !== "time" && '!text-end')}
          >
            {col.label}
          </span>
        ))}
      </div>
      <Table hideHeader aria-label="trades table" classNames={className}>
        <TableHeader>
          {columns.map((column) => (
            <TableColumn
              className={cn("text-start", column.key !== "time" && '!text-end')}
              key={column.key}
            >
              {column.label}
            </TableColumn>
          ))}
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.id} className="hover:cursor-pointer">
              {(columnKey) => {
                return (
                  <TableCell
                    onClick={() => {
                      setSyncedPrice(+row.price);
                    }}
                    className={cn(
                      "text-start", columnKey !== "time" && 'text-end'
                    )}
                  >
                    {renderCell(row, columnKey as keyof Trade)}
                  </TableCell>
                );
              }}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
};

export default MarketTrades;
