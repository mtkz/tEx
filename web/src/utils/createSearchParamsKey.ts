export function createSearchParamsKey(params: Record<string, unknown>, exclude: string[] = []) {
  const keys = Object.keys(params).filter(key => !exclude.includes(key)).sort();
  return keys.map(key => `${key}:${params[key]}`).join('|');
}