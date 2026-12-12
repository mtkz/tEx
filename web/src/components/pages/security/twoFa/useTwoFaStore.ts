import { create } from 'zustand'

export enum TWO_FA_STEP {
  DOWNLOAD,
  GET_SECRET,
  VERIFY
}

type VerificationMethodT = {
  showEmail: string
  showMobile: string
}

type State = {
  step: TWO_FA_STEP
  trackID: string
  verificationMethod: VerificationMethodT
}

type Actions = {
  setStep: (step: TWO_FA_STEP) => void
  setTrackID: (id: string) => void
  setVerificationMethod: (method: VerificationMethodT) => void
  reset: () => void
}

const initialState: State = {
  step: TWO_FA_STEP.DOWNLOAD,
  trackID: '',
  verificationMethod: {
    showEmail: '',
    showMobile: ''
  },
}

export const useTwoFaStore = create<State & Actions>((set) => ({
  ...initialState,

  setStep: (step) => set({ step }),
  setTrackID: (id) => set({ trackID: id }),
  setVerificationMethod: (method) => set({ verificationMethod: method }),

  reset: () => set(initialState),
}))