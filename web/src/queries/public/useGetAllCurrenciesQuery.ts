import { ApiRequest, endpoints } from '@/utils'
import { useQuery } from '@tanstack/react-query'

type TagT = {
    id: string,
    slug: string,
    title: string
}

export type CurrencyT = {
    id: string,
    name: string,
    symbol: string,
    iconUrl: string,
    tags: TagT[]
    type: 'Fiat' | 'Crypto'
}

export type AllCurrenciesListResponseT = {
    currencies: CurrencyT[]
}

const getFn = () => ApiRequest.get<AllCurrenciesListResponseT, Error>(endpoints.publicCurrenciesList)

export default function useGetAllCurrenciesQuery() {
    return useQuery({
        queryKey: ['getAllCurrency'],
        queryFn: getFn,
        refetchInterval: false
    })
}
