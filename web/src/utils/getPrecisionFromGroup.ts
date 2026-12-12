export function getPrecisionFromGroup(num: number): number {
  if (num === undefined) {
    return 0
  }
  const str = num.toString();
  if (str.includes(".")) {
    return str.split(".")[1].length;
  }
  return 0;
}
