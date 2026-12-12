
export function convertTokenPair(pair: string): string {
    if (pair.includes("_")) {

        return pair.replace("_", "").toLowerCase();
    } else {
        const upper = pair.toUpperCase();
        if (upper.endsWith("USDT")) {
            return `${upper.slice(0, -4)}_${upper.slice(-4)}`;
        }
        return `${upper.slice(0, -3)}_${upper.slice(-3)}`;
    }
}