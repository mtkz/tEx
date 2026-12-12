import { ApiRequest, endpoints } from '@/utils'
import { useQuery } from '@tanstack/react-query'
import { FiatDepositActiveForT } from '../user/useGetUserBankInfoQuery'

interface PropsT {
    activeFor: FiatDepositActiveForT
}

export interface CompanyBankPropsT {
    faName: string;
    enName: string;
    iconUrl: string;
}

export interface CompanyBankDetailT {
    id: string; //
    bankName: string;//
    iban: string;
    cardNumber: string;
    accountNumber: string;
    enBelongTo: string;
    faBelongTo: string;
    enFor: string;
    faFor: string;
    activeForDeposit: boolean;//
    activeForCardToCard: boolean;//
    activeForAccountToAccount: boolean;//
    activeForVerifiedDeposit: boolean;//
    bank: CompanyBankPropsT;
    createdAt: string;//
}

interface CompanyBanksResponseT {
    banks: CompanyBankDetailT[];
}

const getFn = ({ activeFor }: PropsT) => ApiRequest.get<CompanyBanksResponseT, Error>(endpoints.companyBanks, { params: { activeFor } })

export default function useGetCompanyBankQuery({activeFor}:PropsT) {
    return useQuery({
        queryKey: ['companyBanksQuery', activeFor],
        queryFn: () => getFn({activeFor})
    })
}
