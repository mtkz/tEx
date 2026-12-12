"use client";

import NoDataDisplay from "@/components/elements/NoDataDisplay";
import {
  Session,
  useDeleteSessionMutation,
  useSessionsInfiniteQuery,
} from "@/queries";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@heroui/react";
import classNames from "classnames";
import React, { useCallback, useRef } from "react";
import useLoginHistoryColumns from "./useLoginHistoryColumns";

const PER_PAGE = 20;
const LoginHistoryTable = () => {
  const { mutate } = useDeleteSessionMutation();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useSessionsInfiniteQuery({ perPage: PER_PAGE });

  const { columns, renderCell } = useLoginHistoryColumns({
    onDelete: mutate,
  });

  const sessions = React.useMemo(
    () => data?.pages?.flatMap((p) => p.sessions) ?? [],
    [data]
  );

  const observer = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback(
    (node: HTMLElement | null) => {
      if (isFetchingNextPage) return;
      if (observer.current) observer.current.disconnect();
      if (!node) return;
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      });
      observer.current.observe(node);
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage]
  );

  return (
    <Table
      removeWrapper
      classNames={{
        base: "max-h-[600px] overflow-auto table-scrollbar",

        th: "!bg-content3 last:text-right sticky top-0 z-20",
        td: "py-2",
        emptyWrapper: "items-center h-full py-24",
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
                "flex items-center gap-1 text-xs text-content4-foreground capitalize"
              )}
            >
              {column.label}
            </div>
          </TableColumn>
        ))}
      </TableHeader>
      <TableBody emptyContent={<NoDataDisplay />}>
        <>
          {sessions.map((row, rowIndex) => {
            const isLast = rowIndex === sessions.length - 1;
            return (
              <TableRow key={row.id}>
                {(columnKey) => (
                  <TableCell>
                    <div ref={isLast ? lastElementRef : undefined}>
                      {renderCell(row, columnKey as keyof Session)}
                    </div>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </>
      </TableBody>
    </Table>
  );
};

export default LoginHistoryTable;
