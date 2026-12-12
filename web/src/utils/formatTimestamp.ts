import moment from "moment";

export function formatTimestamp(timestamp: number): string {
  return moment(timestamp * 1000).format("YYYY-MM-DD HH:mm:ss");
}
