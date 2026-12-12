import { UserInfoResponseT } from "@/queries/user/useGetUserInfoQuery"
import { create } from "zustand"
import { UserInfoDataT } from "../../bankInformation/components/AddCardModal"
import { CompanyBankDetailT, CompanyBankPropsT } from "@/queries/dashboard/useGetCompanyBankQuery"

type CompanyBankInfoT = Omit<CompanyBankDetailT, 'createdAt' | 'bankName' | 'id' | 'activeForVerifiedDeposit' | 'activeForAccountToAccount' | 'activeForCardToCard' | 'activeForDeposit'>
type BankListT = CompanyBankPropsT[] | undefined

interface StatesT {
    userInfoData: UserInfoDataT | undefined
    companyBankInfo: CompanyBankInfoT
    fromValue: string,
    companyBanksList: BankListT
}

interface ActionsT {
    setUserInfoData: (info: UserInfoResponseT) => void
    setCompanyBankInfo: (info: CompanyBankInfoT) => void,
    setFromValue: (value: string) => void,
    setCompanyBanksList: (list: BankListT) => void
    reset: () => void
}

const initStates: StatesT = {
    userInfoData: {
        nationalId: '',
        isVerified: false
    },
    companyBankInfo: {
        iban: '',
        cardNumber: '',
        accountNumber: '',
        enBelongTo: '',
        faBelongTo: '',
        enFor: '',
        faFor: '',
        bank: {enName: '', faName: '', iconUrl: ''}
    },
    fromValue: '',
    companyBanksList: []
}

const useFiatDepositStore = create<StatesT & ActionsT>((set) => ({
    ...initStates,

    setUserInfoData: (userInfoData) => set({ userInfoData }),
    setCompanyBankInfo: (companyBankInfo) => set({companyBankInfo}),
    setFromValue: (fromValue) => set({fromValue}),
    setCompanyBanksList: (companyBanksList) => set({companyBanksList}),

    reset: () => set(initStates)
}))

export default useFiatDepositStore