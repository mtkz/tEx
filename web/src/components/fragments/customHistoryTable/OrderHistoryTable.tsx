"use client";

import { ColumnsType } from "@/utils/types";
import { useAuthStore } from "../../pages/auth/authStore";
import HistoryTableFilter from "../../pages/spot/orderHistory/HistoryTableFilter";
import NonAuthorizedOrderHistory from "../../pages/spot/orderHistory/NonAuthorizedOrderHistory";
import { useTabConfig } from "../../pages/spot/orderHistory/useTabConfigs";
import type { RouteType } from "../../pages/spot/orderHistory/useTabConfigs";
import HistoryTableBody from "./HistoryTable";
import { useHistoryTableData } from "./useHistoryTableData";

export type TableType = "trade" | "spot" | "wallet";
export type SpotHistoryType = "OPEN" | "ORDER" | "TRADE" | "CONVERT";
export type TradeHistoryType = "OPEN" | "ORDER" | "TRADE";
export type WalletHistoryType = "DEPOSIT" | "WITHDRAWAL";
type AnyHistoryType = SpotHistoryType | TradeHistoryType | WalletHistoryType;

interface TableDataRow {
  [key: string]: unknown;
  id: string | number;
}

type OrderHistoryTableProps =
  | { type: "spot"; selectedTab: SpotHistoryType; market?: string }
  | { type: "trade"; selectedTab: TradeHistoryType; market?: string }
  | { type: "wallet"; selectedTab: WalletHistoryType; market?: string };

const OrderHistoryTable = (props: OrderHistoryTableProps) => {
  const { isLoggedIn } = useAuthStore();

  const tabConfig = useTabConfig(props.type);

  let columns: ColumnsType[] | undefined;
  let route: RouteType | undefined;

  if (tabConfig.type === "spot" && props.type === "spot") {
    const entry = tabConfig.tabs[props.selectedTab];
    columns = entry.columns;
    route = entry.route;
  } else if (tabConfig.type === "wallet" && props.type === "wallet") {
    const entry = tabConfig.tabs[props.selectedTab];
    columns = entry.columns;
    route = entry.route;
  } else if (tabConfig.type === "trade" && props.type === "trade") {
    const entry = tabConfig.tabs[props.selectedTab];
    columns = entry.columns;
    route = entry.route;
  }

  const { data, isLoading, isLoadingMore, resetPage } = useHistoryTableData({
    historyType: props.selectedTab as AnyHistoryType,
    market: props.market,
    isDashboard: props.type !== "trade",
  });

  return (
    <>
      {!isLoggedIn && <NonAuthorizedOrderHistory />}

      {isLoggedIn && (
        <div className="flex flex-col gap-2 relative">
          <HistoryTableFilter historyType={props.type} resetPage={resetPage} />
          {columns && route && (
            <HistoryTableBody
              columns={columns}
              route={route}
              tableData={data as unknown as TableDataRow[]}
              isLoading={isLoading}
              isLoadMore={isLoadingMore}
              onScrollLoadLabel="spot_history_table"
              headerStyle="bordered"
              classNames={{
                td: "max-smDesktop:first:stickyColumn",
                th: "max-smDesktop:first:stickyColumn first:!z-30",
              }}
            />
          )}
        </div>
      )}
    </>
  );
};

export default OrderHistoryTable;
