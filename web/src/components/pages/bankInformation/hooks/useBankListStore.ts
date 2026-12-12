import { create } from 'zustand'

interface StatesT {
    page: number
}

interface ActionT {
    setPage: (page:number) => void
}

export const useBankListStore = create<StatesT & ActionT>((set) => ({
    page: 1,

    setPage: (page) => set({page})
}))
