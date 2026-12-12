import { create } from 'zustand'

interface ConvertRateT {
    rate: string
    price: string
    receivedAmount: string
}

interface StatesType {
    buyCoinSymbol: string
    spendCoinSymbol: string
    buyCoinAmount: string
    fromMinimum: number
    fromMaximum: number
    fromPrecision: number
    toMinimum: number
    toMaximum: number
    toPrecision: number
    prevToCoin: string
    convertRate: ConvertRateT
    trackId: string,
    isClearRate: boolean
}

interface ActionsType {
    setBuyCoinAmount: (state: string) => void
    setBuyCoinSymbol: (state: string) => void
    setSpendCoinSymbol: (state: string) => void
    setFromMinimum: (state: number) => void
    setFromMaximum: (state: number) => void
    setFromPrecision: (state: number) => void
    setToMinimum: (state: number) => void
    setToMaximum: (state: number) => void
    setToPrecision: (state: number) => void
    setPrevToCoin: (state: string) => void
    setConvertRate: (state: Partial<ConvertRateT>) => void
    setTrackId: (trackId: string) => void
    setIsClearRate: () => void
    reset: () => void
}

const initStates: StatesType = {
    buyCoinAmount: '',
    spendCoinSymbol: '',
    buyCoinSymbol: '',
    fromMaximum: 0,
    fromMinimum: 0,
    fromPrecision: 0,
    toMaximum: 0,
    toMinimum: 0,
    toPrecision: 0,
    prevToCoin: '',
    convertRate: {
        price: '',
        rate: '',
        receivedAmount: '',
    },
    trackId: '',
    isClearRate: false
}

export const useBuyCoinPriceStore = create<StatesType & ActionsType>((set) => ({
    ...initStates,

    setConvertRate: (payload) =>
        set((state) => ({
            convertRate: { ...state.convertRate, ...payload }
        })),

    setBuyCoinSymbol: (buyCoinSymbol) => set({ buyCoinSymbol }),
    setSpendCoinSymbol: (spendCoinSymbol) => set({ spendCoinSymbol }),
    setBuyCoinAmount: (buyCoinAmount) => set({ buyCoinAmount }),
    setFromMaximum: (fromMaximum) => set({ fromMaximum }),
    setFromMinimum: (fromMinimum) => set({ fromMinimum }),
    setFromPrecision: (fromPrecision) => set({ fromPrecision }),
    setToMaximum: (toMaximum) => set({ toMaximum }),
    setToMinimum: (toMinimum) => set({ toMinimum }),
    setToPrecision: (toPrecision) => set({ toPrecision }),
    setPrevToCoin: (prevToCoin) => set({ prevToCoin }),
    setTrackId: (trackId) => set({ trackId }),
    setIsClearRate: () => set({ isClearRate: true }),

    reset: () => set((state) => ({
        ...initStates,
        prevToCoin: state.prevToCoin
    }))
}))