import { create } from "zustand"

interface StateT {
    available: string,
    total: string,
    fee: string,
    minWithdraw: string,
    supportsMemo: boolean,
    requiredMemo: boolean,
    precision: number
}

interface ActionsT {
    setAvailable: (state: string) => void
    setTotal: (state: string) => void
    setFee: (state: string) => void
    setMinWithdraw: (state: string) => void
    setRequiredMemo: (state: boolean) => void
    setSupportsMemo: (state: boolean) => void
    setPrecision: (state: number) => void
    setReset: () => void
}

const initStates:StateT = {
    available: '',
    total: '',
    fee: '',
    minWithdraw: '',
    requiredMemo: false,
    supportsMemo: false,
    precision: 0
}

export const useWithdrawStore = create<StateT & ActionsT>((set) => ({
    ...initStates,

    setAvailable: (state) => set({available: state}),
    setFee: (state) => set({fee: state}),
    setMinWithdraw: (state) => set({minWithdraw: state}),
    setTotal: (state) => set({total: state}),
    setRequiredMemo: (state) => set({requiredMemo: state}),
    setSupportsMemo: (state) => set({supportsMemo: state}),
    setPrecision: (precision) => set({precision}),
    
    setReset: () => set(initStates)
}))