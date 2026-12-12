'use client'
import NoDataDisplay from "@/components/elements/NoDataDisplay";
import SortIcon from "@/components/fragments/customHistoryTable/SortIcon";
import { ModifiedTicker, ModifiedTickerObj } from "@/components/pages/markets/hooks/useFilterMarkets";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@heroui/react";
import classNames from "classnames";
import { useEffect, useState } from "react";
import { LiveCoinPriceColumnKeyT, useLiveCoinPriceColumns } from "./useLiveCoinPriceColumns";
import { LIVE_COIN_COUNT } from "../LiveCoinPriceSection";

interface Sort {
  key: string;
  direction: "asc" | "desc" | "none";
}

const PAGE_SIZE = 6;

interface LiveCoinPriceTableProps {
    data: ModifiedTickerObj
}

const LiveCoinPriceTable = ({
  data,
}: LiveCoinPriceTableProps) => {
  const { columns, renderCell } = useLiveCoinPriceColumns();
  const [sort, setSort] = useState<Sort>({ key: "", direction: "none" });
  const [sortedRows, setSortedRows] = useState<ModifiedTicker[]>([]);

  useEffect(() => {
    if (!data) return;
    let rows = Object.values(data).slice(0,LIVE_COIN_COUNT);

    if (sort.key && sort.direction !== "none") {
      rows = [...rows].sort((a, b) => {
        const aValue = a[sort.key as keyof ModifiedTicker];
        const bValue = b[sort.key as keyof ModifiedTicker];

        const aNum = Number(aValue);
        const bNum = Number(bValue);

        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sort.direction === "asc" ? aNum - bNum : bNum - aNum;
        } else {
          return sort.direction === "asc"
            ? String(aValue).localeCompare(String(bValue))
            : String(bValue).localeCompare(String(aValue));
        }
      });
    }

    const start = 0 * PAGE_SIZE;
    const end = start + PAGE_SIZE;

    setSortedRows(rows.slice(start, end));
  }, [data, sort]);

  function handleSort(key: string) {
    setSort((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }

      return { key, direction: "asc" };
    });
  }

  if (sortedRows.length === 0) {
    return <NoDataDisplay />;
  }

  return (
    <Table
      removeWrapper
      classNames={{ th: "!bg-transparent [&>*]:last:!justify-end", td: "last:text-end" }}
    >
      <TableHeader>
        {columns.map((column) => (
          <TableColumn key={column.key}>
            <div
              className="flex items-center gap-1 text-xs text-content4-foreground"
              role="button"
              onClick={() => {
                handleSort(column.key);
              }}
            >
              {column.label}
              <div
                className={classNames({
                  block: column.isSortable,
                  hidden: !column.isSortable,
                })}
              >
                <SortIcon
                  sortDirection={
                    sort.key === column.key ? sort.direction : "none"
                  }
                />
              </div>
            </div>
          </TableColumn>
        ))}
      </TableHeader>
      <TableBody>
        {sortedRows.map((row) => (
          <TableRow key={row.market}>
            {(columnKey) => {
              return (
                <TableCell>
                  {renderCell(row, columnKey as LiveCoinPriceColumnKeyT)}
                </TableCell>
              );
            }}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default LiveCoinPriceTable;