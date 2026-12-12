import { create } from "zustand"

interface ThemesT {
    dark: string
    light: string
}

interface ActionsT {
    setThemesColor: (themes: ThemesT) => void
    reset: () => void
}

const initTheme: ThemesT = {
    dark: "#2A2E32",
    light: "#FFFFFF"
}

export const useTvChartTheme = create<ThemesT & ActionsT>(set => ({
    ...initTheme,

    setThemesColor: (themes) =>
        set((prev) => ({
            ...prev,
            ...themes,
        })),

    reset: () => set(initTheme)
}))