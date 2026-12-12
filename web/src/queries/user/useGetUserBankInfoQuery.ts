import { ApiRequest, endpoints } from '@/utils'
import { useQuery } from '@tanstack/react-query'

export type FiatDepositActiveForT = 'card_to_card' | 'account_to_account' | 'verified_deposit'

type PropsT = {
    page: number,
    perPage: number,
    activeFor?: FiatDepositActiveForT
}

interface BankInfoT {
    faName: string
    enName: string
    iconUrl: string
}

export interface BankCardT {
    id: string
    number: string
    iban: string
    bank: BankInfoT
    createdAt: string
}

export interface BankCardsResponseT {
    pageCount: number
    page: number
    previousPage: number
    nextPage: number
    cards: BankCardT[]
}

const getFn = ({ page, perPage, activeFor }: PropsT) => ApiRequest.get<BankCardsResponseT, Error>(endpoints.userKyc('cards'), { params: { page, perPage, activeFor } })

export default function useGetUserBankInfoQuery(
    { page, perPage, activeFor }: PropsT,
    options?: { enabled?: boolean }
) {
    return useQuery({
        queryKey: ['bankInfoQuery', page, perPage, activeFor],
        queryFn: () => getFn({ page, perPage, activeFor }),
        enabled: options?.enabled ?? true, // Default: auto-fetch; can be turned off
        refetchOnWindowFocus: false,
    })
}
