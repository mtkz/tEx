import { create } from "zustand";

type StateT = {
    twoFaEnabled: boolean,
    showEmail: string,
    showPhone: string,
    emailEnabled: boolean,
    mobileEnabled: boolean,
    isLoading: boolean
}

type ActionsT = {
    setTwoFaStatus: (status: boolean) => void,
    setEmailValue: (email: string) => void,
    setMobileValue: (mobile: string) => void,
    setEmailStatus: (status: boolean) => void,
    setMobileStatus: (status: boolean) => void,
    setIsLoading: (status: boolean) => void,
    reset: () => void
}

const initialState:StateT = {
    emailEnabled: false,
    mobileEnabled: false,
    showEmail: '',
    showPhone: '',
    twoFaEnabled: false,
    isLoading: true
}

export const useUserInfoStore = create<StateT & ActionsT>((set) => ({

    ...initialState,

    setEmailStatus: (status) => set({emailEnabled: status}),
    setEmailValue: (email) => set({showEmail: email}),
    setMobileStatus: (status) => set({mobileEnabled: status}),
    setMobileValue: (mobile) => set({showPhone: mobile}),
    setTwoFaStatus: (status) => set({twoFaEnabled: status}),
    setIsLoading: (isLoading) => set({isLoading}),
    
    reset: () => set(initialState)

}))