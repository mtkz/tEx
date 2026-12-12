export const toExpiresDate = (ttlSec?: number | string) => {
    const n = Number(ttlSec);
    if (!Number.isFinite(n) || n <= 0) return undefined;
    return new Date(Date.now() + n * 1000)
};