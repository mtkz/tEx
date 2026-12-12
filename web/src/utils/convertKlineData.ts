type KlineDataInput = {
    s: string;
    t: number[];
    o: number[];
    h: number[];
    l: number[];
    c: number[];
    v: number[];
};

export type KlineDataOutput = {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
};

export function convertKlineData(data: KlineDataInput): KlineDataOutput[] {
    if (data.s !== "ok") {
        throw new Error("Invalid data format");
    }

    const { t, o, h, l, c, v } = data;
    const bars = t.map((time, index) => {

        return {
            time: time * 1000,
            open: o[index],
            high: h[index],
            low: l[index],
            close: c[index],
            volume: v[index],
        }
    })



    return bars;
}