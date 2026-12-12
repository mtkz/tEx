export function getBaseAndQuoteFromPair(pair: string): { base: string; quote: string } {
    if (!pair) {
        return { base: "", quote: "" };
    }

    if (pair.includes("_")) {
        const [base, quote] = pair.split("_");
        return { base, quote };
    } else {

        const upper = pair.toUpperCase();
        if (upper.endsWith("USDT")) {
            return { base: upper.slice(0, -4), quote: upper.slice(-4) };
        }

        return { base: upper.slice(0, -3), quote: upper.slice(-3) };
    }
}