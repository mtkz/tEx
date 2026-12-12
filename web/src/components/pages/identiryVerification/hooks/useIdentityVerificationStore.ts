import { create } from "zustand";

export enum IDENTITY_STEPS {
    MobileConfirm = 'step-1',
    InfoConfirm = 'step-2',
    Verified = 'step-3'
}

type UserInfoDataT = {
    serverMobileStatus: boolean,
    serverBirthday: string,
    serverNationalId: string
}

type StatesT = {
    step: IDENTITY_STEPS,
    userInfoData: UserInfoDataT,
    isLoading: boolean
}

type ActionsT = {
    setStep: (step: IDENTITY_STEPS) => void
    setUserInfoData: (state: UserInfoDataT) => void,
    setIsLoading: (state: boolean) => void
}

const initialState: StatesT = {
    step: IDENTITY_STEPS.MobileConfirm,
    userInfoData: {
        serverBirthday: '',
        serverMobileStatus: false,
        serverNationalId: ''
    },
    isLoading: true
}

export const useIdentityVerificationStore = create<StatesT & ActionsT>((set) => ({

    ...initialState,

    setStep: (step) => set({ step }),

    setUserInfoData: (payload) => set((state) => ({
        userInfoData: { ...state.userInfoData, ...payload }
    })),
    
    setIsLoading: (isLoading) => set({isLoading})

}))
