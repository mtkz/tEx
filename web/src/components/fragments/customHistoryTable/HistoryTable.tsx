"use client";
import NoDataDisplay from "@/components/elements/NoDataDisplay";
import { cn } from "@/lib/utils";
import { ColumnsType, TableDataRow } from "@/utils/types";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableProps,
  TableRow,
} from "@heroui/react";
import React, { useEffect, useRef } from "react";
import CustomLoading from "../../elements/CustomLoading";
import { TableHeaderRenderer } from "./TableHeaderRenderer";
import { TableRowRenderer } from "./TableRowRenderer";
import { RouteType } from "@/components/pages/spot/orderHistory/useTabConfigs";

interface Props extends Pick<TableProps, "classNames"> {
  isLoading: boolean;
  isLoadMore?: boolean;
  tableData?: TableDataRow[];
  columns: ColumnsType[];
  route: RouteType;
  onScrollLoadLabel?: string;
  headerStyle?: "none" | "bordered";
  isCustomStyle?: boolean;
}

const HistoryTableBody: React.FC<Props> = ({
  tableData = [],
  columns,
  route,
  isLoading,
  isLoadMore,
  onScrollLoadLabel,
  headerStyle,
  isCustomStyle,
  classNames: customStyle,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (baseRef.current && onScrollLoadLabel) {
      baseRef.current.setAttribute("data-onscrollelement", onScrollLoadLabel);
    }
  }, []);

  return (
    <div className="flex-1 relative light:!bg-white">
      <Table
        shadow="none"
        removeWrapper
        isHeaderSticky
        aria-label="History table"
        baseRef={baseRef}
        classNames={
          isCustomStyle
            ? customStyle
            : {
                base: cn(
                  "max-h-[330px] table-scrollbar overflow-auto lg:px-3",
                  customStyle?.base
                ),
                tr: cn("!shadow-none !h-5", customStyle?.tr),
                td: cn(
                  "!max-h-fit !rounded-none [&_*]:whitespace-nowrap whitespace-nowrap",
                  customStyle?.td
                ),
                th: cn(
                  "!shadow-none",
                  headerStyle === "bordered" &&
                    "!bg-white dark:!bg-default border-b border-divider",
                  headerStyle === "none" && "!bg-transparent h-0",
                  customStyle?.th
                ),
                emptyWrapper: cn(
                  "items-center h-full py-24 ",
                  customStyle?.emptyWrapper
                ),
                loadingWrapper: cn("py-24", customStyle?.loadingWrapper),
              }
        }
        topContentPlacement="outside"
        bottomContentPlacement="outside"
        bottomContent={isLoadMore ? <CustomLoading /> : null}
      >
        <TableHeader columns={columns}>
          {columns.map((column) => (
            <TableColumn key={column.uid} allowsSorting={column.sortable}>
              <TableHeaderRenderer column={column} />
            </TableColumn>
          ))}
        </TableHeader>

        <TableBody
          emptyContent={<NoDataDisplay />}
          items={tableData}
          isLoading={
            isLoading && isLoadMore
              ? false
              : isLoading && !isLoadMore
                ? true
                : false
          }
          loadingContent={<CustomLoading/>}
        >
          {(item: TableDataRow) => (
            <TableRow key={String(item.id)}>
              {columns.map((column) => (
                <TableCell key={column.uid}>
                  <TableRowRenderer
                    item={item}
                    columnKey={column.uid}
                    route={route}
                  />
                </TableCell>
              ))}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default HistoryTableBody;
