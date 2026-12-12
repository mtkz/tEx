import { create } from "zustand";

interface LastPrice {
  value: string | null;
  dir: "up" | "down";
}

interface SpotStore {
  lastPrice: LastPrice;
  setLastPrice: (prevVal: string | null, newValue: string) => void;
}

export const useSpotStore = create<SpotStore>((set) => ({
  lastPrice: { value: null, dir: "up" },
  setLastPrice: (prevVal: string | null, newValue: string) =>
    set((state) => ({
      lastPrice: {
        value: newValue,
        dir:
          prevVal === null
            ? "up"
            : newValue > prevVal
              ? "up"
              : newValue < prevVal
                ? "down"
                : state.lastPrice.dir,
      },
    })),
}));
