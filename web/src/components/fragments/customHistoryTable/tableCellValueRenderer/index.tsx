"use client";
import ConvertHistoryTableCell from "./convertHistoryTableCell";
import { DepositHistoryTableCell } from "./depositHistoryTableCell";
import NetworkTableCell from "./networkTab";
import OpenOrderTableCell from "./openOrder";
import OrderHistoryTableCell from "./orderHistory";
import TraderHistoryTableCell from "./tradeHistory";
import { WithdrawHistoryTableCell } from "./withdrawHistoryTableCell";

export default function RenderCellContentHandler(
  columnKey: unknown,
  cellValue: string | unknown,
  allData: Record<string, unknown>,
  route: unknown
) {
  switch (route) {
    case "OPEN-ORDER":
      return OpenOrderTableCell(
        columnKey,
        cellValue ? cellValue?.toString() : "",
        allData
      );
    case "ORDER-HISTORY":
      return OrderHistoryTableCell(
        columnKey,
        cellValue ? cellValue?.toString() : "",
        allData
      );
    case "TRADE-HISTORY":
      return TraderHistoryTableCell(
        columnKey,
        cellValue ? cellValue?.toString() : "",
        allData
      );
    case "NETWORK-TAB":
      return NetworkTableCell(
        columnKey,
        cellValue ? cellValue?.toString() : ""
      );

    case "CONVERT-HISTORY":
      return ConvertHistoryTableCell(
        columnKey,
        cellValue ? cellValue?.toString() : "",
        allData
      );
    case "DEPOSIT":
      return DepositHistoryTableCell(
        columnKey,
        cellValue ? cellValue?.toString() : "",
        allData
      );

    case "WITHDRAW":
      return WithdrawHistoryTableCell(
        columnKey,
        cellValue ? cellValue?.toString() : "",
        allData
      );
  }
}
