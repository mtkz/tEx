import WithdrawDetails from "@/components/pages/dashboard/walletHistory/WithdrawDetails";
import { DepositHistoryTableCell } from "./depositHistoryTableCell";

export const WithdrawHistoryTableCell = (
  columnKey: unknown,
  cellValue: string,
  allData: Record<string, unknown>
) => {
  if (columnKey === "details") {
    return <WithdrawDetails id={allData.id as string} status={allData.status as string}/>;
  } else {
    return DepositHistoryTableCell(columnKey, cellValue, allData);
  }
};
