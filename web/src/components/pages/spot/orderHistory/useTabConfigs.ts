import {
  SpotHistoryType,
  TableType,
  TradeHistoryType,
  WalletHistoryType,
} from "@/components/fragments/customHistoryTable/OrderHistoryTable";
import { useTableHistoryStore } from "@/components/fragments/customHistoryTable/useTableHistoryStore";
import {
  CONVERT_HISTORY_TABLE_COLUMNS,
  DEPOSIT_TABLE_COLUMNS,
  SPOT_OPEN_ORDER_TABLE_COLUMNS,
  SPOT_ORDER_HISTORY_TABLE_COLUMNS,
  SPOT_TRADE_HISTORY_TABLE_COLUMNS,
  WITHDRAW_TABLE_COLUMNS,
} from "@/constants/tableHeader";
import { ColumnsType } from "@/utils/types";
import { useTranslation } from "react-i18next";

export type RouteType =
  | "OPEN-ORDER"
  | "ORDER-HISTORY"
  | "TRADE-HISTORY"
  | "CONVERT-HISTORY"
  | "NETWORK-TAB"
  | "DEPOSIT"
  | "WITHDRAW";

interface TabConfigEntry {
  title: string;
  columns: ColumnsType[];
  route: RouteType;
}

type BaseTabs = {
  OPEN: TabConfigEntry;
  ORDER: TabConfigEntry;
  TRADE: TabConfigEntry;
};

type SpotTabs = Record<SpotHistoryType, TabConfigEntry>;
type TradeTabs = Record<TradeHistoryType, TabConfigEntry>;
type WalletTabs = Record<WalletHistoryType, TabConfigEntry>;

type TabConfigResult =
  | { type: "spot"; tabs: SpotTabs }
  | { type: "trade"; tabs: TradeTabs }
  | { type: "wallet"; tabs: WalletTabs };

export function useTabConfig(type: TableType): TabConfigResult {
  const { t } = useTranslation();

  const {orderCount} = useTableHistoryStore()

  const base: BaseTabs = {
    OPEN: {
      title: `${t("spot:openOrder")} ${orderCount ? `(${orderCount})` : ''}`,
      columns: SPOT_OPEN_ORDER_TABLE_COLUMNS,
      route: "OPEN-ORDER",
    },
    ORDER: {
      title: t("spot:orderHistory"),
      columns: SPOT_ORDER_HISTORY_TABLE_COLUMNS,
      route: "ORDER-HISTORY",
    },
    TRADE: {
      title: t("spot:TradesHistory"),
      columns: SPOT_TRADE_HISTORY_TABLE_COLUMNS,
      route: "TRADE-HISTORY",
    },
  };

  if (type === "spot") {
    return {
      type: "spot",
      tabs: {
        ...base,
        CONVERT: {
          title: t("dashboard:convert-history"),
          columns: CONVERT_HISTORY_TABLE_COLUMNS,
          route: "CONVERT-HISTORY",
        },
      },
    };
  }

  if (type === "wallet") {
    return {
      type: "wallet",
      tabs: {
        DEPOSIT: {
          title: t("dashboard:deposit"),
          columns: DEPOSIT_TABLE_COLUMNS,
          route: "DEPOSIT",
        },
        WITHDRAWAL: {
          title: t("dashboard:withdraw"),
          columns: WITHDRAW_TABLE_COLUMNS,
          route: "WITHDRAW",
        },
      },
    };
  }

  return { type: "trade", tabs: base };
}
