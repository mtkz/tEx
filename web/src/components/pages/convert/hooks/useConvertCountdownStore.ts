import { create } from "zustand"

type CountdownState = {
  ttl: number | null   // total ttl value (in seconds)
  remaining: number | null  // live countdown (in seconds)
  startCountdown: (ttl: number) => void
  clearCountdown: () => void,
}

export const useConvertCountdownStore = create<CountdownState>((set, get) => {
  let intervalId: NodeJS.Timeout | null = null

  return {
    ttl: null,
    remaining: null,

    startCountdown: (ttl: number) => {
      if (intervalId) clearInterval(intervalId)

      set({ ttl, remaining: ttl })

      intervalId = setInterval(() => {
        const current = get().remaining
        if (current && current > 1) {
          set({ remaining: current - 1 })
        } else {
          set({ remaining: 0 })
          if (intervalId) {
            clearInterval(intervalId)
            intervalId = null
          }
        }
      }, 1000)
    },

    clearCountdown: () => {
      if (intervalId) {
        clearInterval(intervalId)
        intervalId = null
      }
      set({ ttl: null, remaining: null })
    },
  }
})
