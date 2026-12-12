import { create } from 'zustand'

interface CoinBalance {
  available: number
  fiatBalance: string
}

interface ConvertRateT {
  rate: string
  price: string
  consumeCurrencyIcon: string
  receivedAmount: string
  receivedCurrencyIcon: string,
  fee: string
}

interface StatesType {
  fromMinimum: number
  fromMaximum: number
  fromPrecision: number
  toMinimum: number
  toMaximum: number
  toPrecision: number
  fromCoinBalance: CoinBalance
  toCoinBalance: CoinBalance
  prevToCoin: string
  convertRate: ConvertRateT
  trackId: string,
  isClearRate: boolean
}

interface ActionsType {
  setFromMinimum: (state: number) => void
  setFromMaximum: (state: number) => void
  setFromPrecision: (state: number) => void
  setToMinimum: (state: number) => void
  setToMaximum: (state: number) => void
  setToPrecision: (state: number) => void
  setFromCoinBalance: (balance: Partial<CoinBalance>) => void
  setToCoinBalance: (balance: Partial<CoinBalance>) => void
  setPrevToCoin: (state: string) => void
  setConvertRate: (state: Partial<ConvertRateT>) => void
  setTrackId: (trackId: string) => void
  setIsClearRate: () => void
  reset: () => void
}

const initStates: StatesType = {
  fromMaximum: 0,
  fromMinimum: 0,
  fromPrecision: 0,
  toMaximum: 0,
  toMinimum: 0,
  toPrecision: 0,
  fromCoinBalance: { available: 0, fiatBalance: '' },
  toCoinBalance: { available: 0, fiatBalance: '' },
  prevToCoin: '',
  convertRate: {
    consumeCurrencyIcon: '',
    price: '',
    rate: '',
    receivedAmount: '',
    receivedCurrencyIcon: '',
    fee: ''
  },
  trackId: '',
  isClearRate: false
}

export const useConvertStore = create<StatesType & ActionsType>((set) => ({
  ...initStates,

  setConvertRate: (payload) =>
    set((state) => ({
      convertRate: { ...state.convertRate, ...payload }
    })),

  setFromCoinBalance: (balance) =>
    set((state) => ({
      fromCoinBalance: { ...state.fromCoinBalance, ...balance }
    })),

  setToCoinBalance: (balance) =>
    set((state) => ({
      toCoinBalance: { ...state.toCoinBalance, ...balance }
    })),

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
    fromMaximum: state.fromMaximum,
    fromMinimum: state.fromMinimum,
    fromPrecision: state.fromPrecision,
    toMaximum: state.toMaximum,
    toMinimum: state.toMinimum,
    toPrecision: state.toPrecision,
    toCoinBalance: state.toCoinBalance,
    fromCoinBalance: state.fromCoinBalance,
    prevToCoin: state.prevToCoin
  }))
}))