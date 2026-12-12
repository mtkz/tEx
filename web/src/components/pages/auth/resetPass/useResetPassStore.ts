import { create } from 'zustand'

export type MethodT = 'EMAIL' | 'PHONE'

export type ResetPassMethodT = { method: MethodT; value: string }

type VerificationMethodT = {
  showEmail: string
  showMobile: string
  enable2f: boolean
}

type State = {
  step: number
  trackID: string
  resetPassMethod: ResetPassMethodT
  verificationMethod: VerificationMethodT
}

type Actions = {
  setStep: (step: number) => void
  setTrackID: (id: string) => void
  setResetPassMethod: (method: ResetPassMethodT) => void
  setVerificationMethod: (method: VerificationMethodT) => void
  reset: () => void
}

const initialState: State = {
  step: 1,
  trackID: '',
  resetPassMethod: { method: 'EMAIL', value: '' },
  verificationMethod: {
    showEmail: '',
    showMobile: '',
    enable2f: false,
  },
}

export const useResetPassStore = create<State & Actions>((set) => ({
  ...initialState,

  setStep: (step) => set({ step }),
  setTrackID: (id) => set({ trackID: id }),
  setResetPassMethod: (method) => set({ resetPassMethod: method }),
  setVerificationMethod: (method) => set({ verificationMethod: method }),

  reset: () => set(initialState),
}))