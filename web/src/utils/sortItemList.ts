import { SortDirection } from "./types";

// Utility to sort a list by key + direction
export function sortItemList <T extends Record<string, unknown>>(
  list: T[],
  key: keyof T,
  direction: SortDirection
): T[] {
  if (!list || direction === "none") return list;

  return [...list].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];

    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return direction === "asc" ? 1 : -1;
    if (bVal == null) return direction === "asc" ? -1 : 1;

    if (typeof aVal === "number" && typeof bVal === "number") {
      return direction === "asc" ? aVal - bVal : bVal - aVal;
    }

    return direction === "asc"
      ? String(aVal).localeCompare(String(bVal))
      : String(bVal).localeCompare(String(aVal));
  });
};