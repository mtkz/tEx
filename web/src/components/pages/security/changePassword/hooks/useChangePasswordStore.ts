import { create } from "zustand";
import { ResponseT } from "./useCheckPasswordMutation";

export enum CHANGE_PASS_STEPS {
    Check,
    Verify
}

type StateType = ResponseT & {
  step: CHANGE_PASS_STEPS
}

const initialState: StateType = {
  emailEnabled: false,
  enable2f: false,
  phoneEnabled: false,
  showEmail: '',
  showPhone: '',
  trackId: '',
  step: CHANGE_PASS_STEPS.Check
}


type ActionsType = {
    setData: (data:ResponseT) => void,
    setStep: (step:CHANGE_PASS_STEPS) => void,
    reset: () => void
}

export const useChangePasswordStore = create<StateType & ActionsType>((set) => ({
    ...initialState,
    setData: (data) => set(data),
    setStep: (step) => set({step}),
    reset: () => set(initialState)
}))