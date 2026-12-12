import NoDataDisplay from "@/components/elements/NoDataDisplay";
import SortIcon from "@/components/fragments/customHistoryTable/SortIcon";
import { Ticker } from "@/queries";
import {
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@heroui/react";
import classNames from "classnames";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import {
  ModifiedTicker,
  ModifiedTickerObj
} from "../hooks/useFilterMarkets";
import { useSpotMarketColumns } from "../spot/spotMarketsColumns";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/utils/routes";

interface Props {
  data?: ModifiedTickerObj;
  selectedItems?: string[];
  setSelectedItems?: Dispatch<SetStateAction<string[]>>;
  isSelectable?: boolean;
}

interface Sort {
  key: string;
  direction: "asc" | "desc" | "none";
}

const PAGE_SIZE = 6;

const MarketsTable = ({
  data,
  setSelectedItems,
  selectedItems,
  isSelectable = false,
}: Props) => {
  const { columns, renderCell } = useSpotMarketColumns({
    isSelectable,
    onSelectionChange: handleSelectionChange,
    selectedItems,
  });
  const [sort, setSort] = useState<Sort>({ key: "", direction: "none" });
  const [sortedRows, setSortedRows] = useState<ModifiedTicker[]>([]);
  const [page, setPage] = useState<number>(1);

  const pages = data ? Math.ceil(Object.values(data).length / PAGE_SIZE) : 0;

  const {push} = useRouter()

  useEffect(() => {
    if (!data) return;
    let rows = Object.values(data);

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

    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;

    setSortedRows(rows.slice(start, end));
  }, [data, sort, page]);

  function handleSelectionChange(market: string) {
    if (selectedItems?.includes(market)) {
      setSelectedItems?.(selectedItems.filter((item) => item !== market));
    } else {
      setSelectedItems?.([...(selectedItems ?? []), market]);
    }
  }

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
      classNames={{ th: "!bg-transparent" }}
      bottomContent={
        <div className="w-full flex justify-end">
          <Pagination
            showControls
            color="default"
            initialPage={page}
            total={pages}
            onChange={(page) => setPage(page)}
            classNames={{
              item: "!bg-transparent",
              prev: "!bg-transparent",
              next: "!bg-transparent",
            }}
          />
        </div>
      }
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
          <TableRow key={row.market} onClick={() => push(ROUTES.spotTrade(row.market))} className="hover:bg-divider/5 cursor-pointer transition-background">
            {(columnKey) => {
              return (
                <TableCell className="first:rounded-small last:rounded-small">
                  {renderCell(row, columnKey as keyof Omit<Ticker, "tags">)}
                </TableCell>
              );
            }}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default MarketsTable;
