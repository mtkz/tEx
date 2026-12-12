import { create } from "zustand"

interface PriceStore {
    initialPrice: number | null
    setInitialPrice: (price: number | null) => void
    setSyncedPrice: (price: number) => void,
    syncedPrice: number | null
}

export const usePriceStore = create<PriceStore>((set) => ({
    initialPrice: null,
    setInitialPrice: (price: number | null) => set(() => ({
        initialPrice: price
    })),
    syncedPrice: null,
    setSyncedPrice: (price: number) => set(() => ({
        syncedPrice: price
    }))
}))