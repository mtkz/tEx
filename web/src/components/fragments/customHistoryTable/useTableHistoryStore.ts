import { create } from "zustand"

interface StatesT {
  orderCount: string | null
}

interface ActionsT {
  setOrderCount: (count: string | null) => void
}

const initStates: StatesT = {
  orderCount: '0'
}

export const useTableHistoryStore = create<StatesT & ActionsT>((set) => ({
  ...initStates,
  setOrderCount: (orderCount) => {
    set({ orderCount })
  }
}))
