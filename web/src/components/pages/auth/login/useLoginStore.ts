import { create } from 'zustand'

export type MethodT = 'EMAIL' | 'PHONE' | '2FA'

export type LoginMethodT = { method: MethodT; value: string }

type VerificationMethodT = {
  showEmail: string
  showMobile: string
  enabled2fa: boolean
}

type State = {
  step: number
  trackID: string
  loginMethod: LoginMethodT
  verificationMethod: VerificationMethodT
}

type Actions = {
  setStep: (step: number) => void
  setTrackID: (id: string) => void
  setLoginMethod: (method: LoginMethodT) => void
  setVerificationMethod: (method: VerificationMethodT) => void
  reset: () => void
}

const initialState: State = {
  step: 1,
  trackID: '',
  loginMethod: { method: 'EMAIL', value: '' },
  verificationMethod: {
    showEmail: '',
    showMobile: '',
    enabled2fa: false,
  },
}

export const useLoginStore = create<State & Actions>((set) => ({
  ...initialState,

  setStep: (step) => set({ step }),
  setTrackID: (id) => set({ trackID: id }),
  setLoginMethod: (method) => set({ loginMethod: method }),
  setVerificationMethod: (method) => set({ verificationMethod: method }),

  reset: () => set(initialState),
}))