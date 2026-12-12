export function filterByMarket<T extends { market?: string }>(
  data: T[],
  currentMarket: string
): T[] {
  return data.filter(item => item.market === currentMarket);
}
