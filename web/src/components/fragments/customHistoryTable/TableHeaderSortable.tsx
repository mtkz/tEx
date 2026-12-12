import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@heroui/react";
import SortIcon from "./SortIcon";
import { usePrevious } from "@/hooks";
import { SortDirection, sortItemList } from "@/utils";

interface TableHeaderSortableProps<T extends Record<string, unknown>> {
  buttonLabel: string;
  sortKey: keyof T & string;
  itemsList: T[] | undefined;
  onSort: (sortedItems: T[] | undefined) => void;
  isActiveSort: boolean;
  onActiveSortChange: (sortKey: string | null) => void;
}

// Utility to get next direction in cycle
const getNextSortDirection = (current: SortDirection): SortDirection =>
  current === "none" ? "asc" : current === "asc" ? "desc" : "none";

export default function TableHeaderSortable<T extends Record<string, unknown>>({
  buttonLabel,
  sortKey,
  itemsList,
  onSort,
  isActiveSort,
  onActiveSortChange,
}: TableHeaderSortableProps<T>) {
  const [sortDirection, setSortDirection] = useState<SortDirection>("none");
  const prevItemsList = usePrevious(itemsList);

  // Handle user click to change sort direction
  const handleSort = useCallback(() => {
    const newDirection = getNextSortDirection(sortDirection);
    setSortDirection(newDirection);
    onActiveSortChange(newDirection === "none" ? null : sortKey);

    if (itemsList) {
      const sorted = sortItemList(itemsList, sortKey, newDirection);
      onSort(sorted);
    }
  }, [sortDirection, sortKey, itemsList, onActiveSortChange, onSort]);

  // Reset sortDirection if column becomes inactive
  useEffect(() => {
    if (!isActiveSort && sortDirection !== "none") {
      setSortDirection("none");
    }
  }, [isActiveSort, sortDirection]);

  // Re-sort when sort criteria or WebSocket-updated items change
  useEffect(() => {
    if (!isActiveSort || !itemsList || sortDirection === "none") return;

    // Avoid unnecessary re-sorting if data didn't change
    if (JSON.stringify(itemsList) === JSON.stringify(prevItemsList)) return;

    const sorted = sortItemList(itemsList, sortKey, sortDirection);
    onSort(sorted);
  }, [itemsList, isActiveSort, sortDirection, sortKey, onSort, prevItemsList]);

  return (
    <Button
      onPress={handleSort}
      className="w-fit h-fit p-0 min-w-0 text-inherit hover:text-default-foreground"
      variant="light"
      size="sm"
      endContent={<SortIcon sortDirection={sortDirection} />}
    >
      {buttonLabel}
    </Button>
  );
}