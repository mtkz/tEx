import { create } from "zustand"
import { UserInfoDataT } from "../../bankInformation/components/AddCardModal"
import { UserInfoResponseT } from "@/queries/user/useGetUserInfoQuery"

type UsernameT = {
    firstName: string,
    lastName: string
}

type CardInfoT = {
    bank: {
        faName: string,
        enName: string
    },
    bankIcon: string,
    iban: string
}

interface StateT {
    available: string,
    total: string,
    fee: string,
    minWithdraw: string,
    currencySymbol: string,
    cardInfo: CardInfoT,
    username: UsernameT
    userInfoData: UserInfoDataT | undefined
    precision: number
}

interface ActionsT {
    setAvailable: (state: string) => void
    setTotal: (state: string) => void
    setFee: (state: string) => void
    setMinWithdraw: (state: string) => void,
    setCardInfo: (state: CardInfoT) => void
    setCurrencySymbol: (state: string) => void,
    setUsername: (state: UsernameT) => void
    setReset: () => void
    setUserInfoData: (info: UserInfoResponseT | undefined) => void
    setPrecision: (state: number) => void
}

const initStates: StateT = {
    available: '',
    total: '',
    fee: '',
    minWithdraw: '',
    currencySymbol: 'IRT',
    cardInfo: {
        bank: {
            enName: '',
            faName: ''
        },
        bankIcon: '',
        iban: ''
    },
    username: {
        firstName: '',
        lastName: ''
    },
    userInfoData: {
        nationalId: '',
        isVerified: false
    },
    precision: 0
}

export const useFiatWithdrawStore = create<StateT & ActionsT>((set) => ({
    ...initStates,

    setAvailable: (state) => set({ available: state }),
    setFee: (state) => set({ fee: state }),
    setMinWithdraw: (state) => set({ minWithdraw: state }),
    setTotal: (state) => set({ total: state }),
    setCurrencySymbol: (currencySymbol) => set({ currencySymbol }),
    setCardInfo: (cardInfo) => set({ cardInfo }),
    setUsername: (username) => set({ username }),
    setUserInfoData: (userInfoData) => set({ userInfoData }),
    setPrecision: (precision) => set({precision}),

    setReset: () => set(initStates)
}))