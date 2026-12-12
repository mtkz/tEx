import { useEffect, useMemo, useRef, useState } from "react";
import { createSearchParamsKey } from "../utils/createSearchParamsKey";

interface Identifiable {
  id: string | number;
}

interface UseOnScrollLoadProps<T extends Identifiable> {
  searchParams: Record<string, unknown>;
  recentDate: T[] | undefined;
  pageCount: number;
  containerElement: string;
  isError: boolean;
}

interface Output<T extends Identifiable> {
  pageNumber: number;
  mergedData: T[];
  loadingRef: boolean;
  resetData: () => void;
}

export function useOnScrollLoad<T extends Identifiable>({
  searchParams,
  containerElement,
  pageCount,
  recentDate,
  isError,
}: UseOnScrollLoadProps<T>): Output<T> {
  const [pageNumber, setPageNumber] = useState(1);
  const [mergedData, setMergedData] = useState<T[]>([]);
  const loadingRef = useRef(false);
  const pageRef = useRef(pageNumber);
  const pageCountRef = useRef(pageCount);
  const sectionRef = useRef<HTMLElement | null>(null);

  const searchParamsKey = useMemo(
    () => createSearchParamsKey(searchParams, ["page"]),
    [searchParams]
  );

  // Update sectionRef when containerElement changes
  useEffect(() => {
    sectionRef.current = document.querySelector<HTMLElement>(
      `[data-onscrollelement="${containerElement}"]`
    );
  }, [containerElement]);

  // Keep refs in sync
  useEffect(() => {
    pageRef.current = pageNumber;
  }, [pageNumber]);

  useEffect(() => {
    pageCountRef.current = pageCount;
  }, [pageCount]);

  // Scroll listener
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handleScroll = () => {
      const scrollTop = section.scrollTop;
      const scrollHeight = section.scrollHeight;
      const clientHeight = section.clientHeight;

      if (
        !loadingRef.current &&
        scrollTop + clientHeight >= scrollHeight - 0 &&
        pageRef.current < pageCountRef.current
      ) {
        loadingRef.current = true;
        setPageNumber((prev) => prev + 1);
      }
    };

    section.addEventListener("scroll", handleScroll);
    return () => {
      section.removeEventListener("scroll", handleScroll);
    };
  }, [containerElement]);

  // Handle error response: cancel loading, show warning
  useEffect(() => {
    if (isError && pageRef.current > 1) {
      alert("Failed to load more data."); // it is temporary, soon replaced with a snackbar
      loadingRef.current = false;
    }
  }, [isError]);

  // Merge recent data only when it changes
  useEffect(() => {
    if (!recentDate || recentDate.length === 0) return;

    setMergedData((prev) => {
      if (pageRef.current === 1) {
        // If on first page, replace data entirely
        return recentDate;
      } else {
        // Merge with existing data, avoiding duplicates
        const existingIds = new Set(prev.map((item) => item.id));
        const newItems = recentDate.filter((item) => !existingIds.has(item.id));
        return [...prev, ...newItems];
      }
    });

    loadingRef.current = false;
  }, [recentDate]);

  // Reset on searchParams change
  useEffect(() => {
    setPageNumber(1);
    setMergedData(recentDate ?? []);
    loadingRef.current = false;
  }, [searchParamsKey]);

  function resetData() {
    setPageNumber(1);
    setMergedData(recentDate ?? []);
    loadingRef.current = false;
    if (sectionRef.current) sectionRef.current.scrollTop = 0;
  }

  return { pageNumber, mergedData, loadingRef: loadingRef.current, resetData };
}
