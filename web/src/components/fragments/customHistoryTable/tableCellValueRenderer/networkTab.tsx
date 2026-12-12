import NetworkStatus from "@/components/pages/spot/networkTab/NetworkStatus";
import { toBoolean } from "../../../../utils/toBoolean";

export default function NetworkTableCell(
  columnKey: unknown,
  cellValue: string
) {
  if (!cellValue && (columnKey !== 'withdrawable' && columnKey !== 'depositable')) {
    return <div>--</div>;
  } else {
    switch (columnKey) {
      case "withdrawable":
        return <NetworkStatus status={toBoolean(cellValue)} />;
      case "depositable":
        return <NetworkStatus status={toBoolean(cellValue)} />;
      default:
        return <span className="text-nowrap">{cellValue}</span>;
    }
  }
}
