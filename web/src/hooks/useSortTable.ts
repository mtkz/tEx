import { useEffect, useState } from "react";

export interface Sort {
    key: string;
    direction: "asc" | "desc" | "none";
}
interface Props<T> { data: T[], page?: number, pageSize?: number }

export const useSortTable = <T>({ data, page, pageSize }: Props<T>) => {
    const [sort, setSort] = useState<Sort>({ key: "", direction: "none" });
    const [sortedRows, setSortedRows] = useState<T[]>([]);

    useEffect(() => {
        if (!data) return;
        let rows = Object.values(data);

        if (sort.key && sort.direction !== "none") {
            rows = [...rows].sort((a, b) => {
                const aValue = a[sort.key as keyof T];
                const bValue = b[sort.key as keyof T];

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

        if (page && pageSize) {
            const start = (page - 1) * pageSize;
            const end = start + pageSize;
            setSortedRows(rows.slice(start, end));
        }

        else {
            setSortedRows(rows);
        }

    }, [data, sort, page]);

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

    return { sortedRows, sort, onSort: handleSort }

}