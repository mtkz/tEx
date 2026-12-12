import React from "react";
import RenderCellContentHandler from "@/components/fragments/customHistoryTable/tableCellValueRenderer";
import { TableDataRow } from "@/utils/types";
import { RouteType } from "@/components/pages/spot/orderHistory/useTabConfigs";

interface Props {
  item: TableDataRow;
  columnKey: string | number;
  route: RouteType;
}

export const TableRowRenderer: React.FC<Props> = ({
  item,
  columnKey,
  route,
}) => {
  const cellValue = item[columnKey];
  return RenderCellContentHandler(columnKey, cellValue, item, route);
};
