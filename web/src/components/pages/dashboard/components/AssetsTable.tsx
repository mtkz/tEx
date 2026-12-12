import SortIcon from "@/components/fragments/customHistoryTable/SortIcon";
import { useSortTable } from "@/hooks";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@heroui/react";
import classNames from "classnames";
import { ModifiedBalance } from "./useAssets";
import { useAssetsColumns } from "./useAssetsColumns";
import { useHideAssetsStore } from "./useHideAssetStore";
import NoDataDisplay from "@/components/elements/NoDataDisplay";

const PAGE_SIZE = 6;

interface Props {
  data: ModifiedBalance[];
}

const AssetsTable = ({ data }: Props) => {
  const { isHidden } = useHideAssetsStore();
  const { columns, renderCell } = useAssetsColumns(isHidden);

  const { onSort, sort, sortedRows } = useSortTable({
    data,
    pageSize: PAGE_SIZE,
  });

  return (
    <Table
      removeWrapper
      classNames={{
        th: "!bg-content3 last:text-right sticky top-0 z-20",
        td: "py-4",
        emptyWrapper: "items-center h-full py-24"
      }}
    >
      <TableHeader>
        {columns.map((column, index) => (
          <TableColumn
            key={column.key}
            className={classNames({
              "max-smDesktop:sticky-header-1": index === 0,
              "max-smDesktop:sticky-header-2 max-smDesktop:!left-[76px]":
                index === 1,
            })}
          >
            <div
              className={classNames(
                "flex items-center gap-1 text-xs text-content4-foreground",
                { "justify-end": index === columns.length - 1 }
              )}
              role="button"
              onClick={() => {
                if (column.key === "value") {
                  onSort(`value.total`);
                }
                onSort(column.key);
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
      <TableBody
        emptyContent={<NoDataDisplay />}
      >
        {sortedRows.map((row) => (
          <TableRow key={row.symbol}>
            {(columnKey) => {
              return (
                <TableCell
                  className={classNames({
                    "max-smDesktop:sticky-body-1 ": columnKey === "symbol",
                    "max-smDesktop:sticky-body-2 max-smDesktop:!left-[76px]":
                      columnKey === "total",
                  })}
                >
                  {renderCell(row, columnKey as keyof ModifiedBalance)}
                </TableCell>
              );
            }}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default AssetsTable;
