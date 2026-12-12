import { create } from "zustand";

export interface HideAssetsStore {
    isHidden: boolean;
    toggleHide: () => void;
}

export const useHideAssetsStore = create<HideAssetsStore>((set) => ({
    isHidden: false,
    toggleHide: () => set(state => ({ isHidden: !state.isHidden }))
}))