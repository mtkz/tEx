'use client'
import { useAuthStore } from "@/components/pages/auth/authStore";
import { useOnScrollLoad } from "@/hooks";
import {
  useConvertHistoryQuery,
  useDepositsQuery,
  useWithdrawalsQuery,
} from "@/queries";
import { Convert } from "@/queries/dashboard/convertHistory";
import { Transaction } from "@/queries/dashboard/walletQuery";
import { Order, sideT, Trade, useOrdersQuery } from "@/queries/spot/orderQuery";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useTableHistoryStore } from "./useTableHistoryStore";

export type HistoryType =
  | "OPEN"
  | "ORDER"
  | "TRADE"
  | "CONVERT"
  | "WITHDRAWAL"
  | "DEPOSIT";

type ParamKeys =
  | "type"
  | "side"
  | "role"
  | "startDate"
  | "endDate"
  | "hide-pair"
  | "market"
  | "status"
  | "symbol";

interface Props {
  historyType: HistoryType;
  market?: string;
  isDashboard: boolean;
}

type QueryParams = Partial<Record<ParamKeys, string>>;

const PER_PAGE = 10;


export const useHistoryTableData = ({
  historyType,
  market,
  isDashboard,
}: Props) => {
  market = market?.toUpperCase()
  const [page, setPage] = useState<number>(1);
  const { isLoggedIn } = useAuthStore();

  const { setOrderCount } = useTableHistoryStore()

  const orderHistoryType = historyType === "TRADE" ? "trades" : "orders";

  const searchParams = useSearchParams();
  const paramKeys: ParamKeys[] = [
    "type",
    "side",
    "role",
    "startDate",
    "endDate",
    "hide-pair",
    "market",
    "status",
    "symbol",
  ];

  const queryParams = useMemo(() => {
    const temp: QueryParams = {};
    paramKeys.forEach((param) => {
      if (param === "market" && searchParams.get("hide-pair") && !isDashboard) {
        temp[param] = market;
      } else if (param === "status" && historyType === "OPEN") {
        temp[param] = "OPEN";
      } else {
        temp[param] = searchParams.get(param) ?? undefined;
      }
    });
    return temp;
  }, [historyType, searchParams]);

  const { startDate, endDate, symbol } = queryParams;

  const ordersIsEnabled = useMemo(
    () =>
      (historyType === "ORDER" ||
        historyType === "OPEN" ||
        historyType === "TRADE") &&
      isLoggedIn,
    [historyType, isLoggedIn]
  );

  const convertIsEnabled = useMemo(
    () => historyType === "CONVERT" && isLoggedIn,
    [historyType, isLoggedIn]
  );

  const withdrawIsEnabled = useMemo(
    () => historyType === "WITHDRAWAL" && isLoggedIn,
    [historyType]
  );

  const depositIsEnabled = useMemo(
    () => historyType === "DEPOSIT" && isLoggedIn,
    [historyType]
  );

  const { data, isLoading, isError, refetch: refetchOrders } = useOrdersQuery(
    {
      ...queryParams,
      page,
      perPage: PER_PAGE,
      side: queryParams.side as sideT,
      orderHistoryType,
    },
    ordersIsEnabled
  );

  const {

    refetch: refetchConverts,
    data: convertsData,
    isLoading: isFetchingConvert,
    isError: isConvertErr,
  } = useConvertHistoryQuery(
    {
      market,
      page,
      perPage: PER_PAGE,
      startDate,
      endDate,
    },
    convertIsEnabled
  );

  const {
    refetch: refetchDeposits,
    data: depositsData,
    isLoading: isFetchingDeposit,
    isError: isDepositErr,
  } = useDepositsQuery(
    {
      endDate,
      page,
      perPage: PER_PAGE,
      startDate,
      symbol,
    },
    depositIsEnabled
  );

  const {
    refetch: refetchWithdraws,
    data: withdrawsData,
    isLoading: isFetchingWithdraws,
    isError: isWithdrawErr,
  } = useWithdrawalsQuery(
    {
      endDate,
      page,
      perPage: PER_PAGE,
      startDate,
      symbol,
    },
    withdrawIsEnabled
  );

  const tableData = useMemo(() => {
    if (historyType === "DEPOSIT") {
      return depositsData?.deposits ?? [];
    }
    if (historyType === "WITHDRAWAL") {
      return withdrawsData?.withdraws ?? [];
    }
    if (historyType === "CONVERT") {
      return convertsData?.converts ?? [];
    }
    return historyType === "TRADE"
      ? (data?.trades ?? [])
      : (data?.orders ?? []);
  }, [data, historyType, convertsData, withdrawsData, depositsData]);

  useEffect(() => {
    if (data) {
      const count = historyType === 'OPEN' ? data.openOrdersCount ?? '0' : null
      setOrderCount(count)
    }
  }, [data, historyType, setOrderCount])


  const {
    pageNumber: scrollPage,
    mergedData,
    loadingRef,
    resetData,
  } = useOnScrollLoad<Order | Trade | Convert | Transaction>({
    containerElement: "spot_history_table",
    pageCount: data ? data.pageCount : 0,
    recentDate: tableData,
    searchParams: { ...queryParams, selectedTab: historyType },
    isError: isError || isConvertErr || isDepositErr || isWithdrawErr,
  });

  useEffect(() => {
    setPage(scrollPage);
  }, [scrollPage]);

  function resetPage() {
    if (page === 1) {
      if (historyType === "DEPOSIT") {
        refetchDeposits()
      }
      if (historyType === "WITHDRAWAL") {
        refetchWithdraws()
      }
      if (historyType === "CONVERT") {
        refetchConverts()
      }
      else {
        refetchOrders()
      }
    }
    setPage(1);
    resetData();

  }

  return {
    isLoading:
      isLoading ||
      isFetchingConvert ||
      isFetchingWithdraws ||
      isFetchingDeposit,
    isLoadingMore: loadingRef,
    data: mergedData,
    resetPage,
  };
};
