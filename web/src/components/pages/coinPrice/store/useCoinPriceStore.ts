import { CoinPriceResponseT } from '@/queries/public/useGetCoinPriceQuery'
import { create } from 'zustand'
import { CurrencyInfoT } from '../../spot/infoTab/useCurrencyInfoQuery'

type StatesT =  Partial<CoinPriceResponseT & CurrencyInfoT>

interface ActionsT {
    setCoinPriceData: (coinPriceData:StatesT) => void,
    reset: () => void
}

const initStates: StatesT = {
    market: '',
    iconUrl: '',
    baseName: '',
    baseSymbol: '',
    defaultQoute: '',
    close: '',
    open: '',
    high: '',
    low: '',
    Open7: '',
    Open30: '',
    Open90: '',
    Open365: '',
    website: '',
    whitePaper: ''
}

export const useCoinPriceStore = create<StatesT & ActionsT>((set) => ({
    ...initStates,

    setCoinPriceData: (coinPriceData) => set({...coinPriceData}),

    reset: () => set(initStates)
}))
