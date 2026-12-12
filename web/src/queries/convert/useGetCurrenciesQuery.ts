import { ApiRequest, endpoints } from '@/utils'
import { useQuery } from '@tanstack/react-query'

export interface ConvertCurrencyTagT {
    id: string
    slug: string
    title: string
}

export interface ConvertCurrencyMarketT {
    id: string
    name: string
    base: string
    qoute: string
    priceConvertMinimum: number
    priceConvertMaximum: number
    quantityConvertMinimum: number
    quantityConvertMaximum: number
    priceMinimum: number
    pricePrecision: number
    quantityMinimum: number
    quantityPrecision: number
    slug: string
    decimalSteps: number[]
}

export interface ConvertCurrencyT {
    id: string
    name: string
    symbol: string
    iconUrl: string
    available: string
    fiatBalance: string
    tags: ConvertCurrencyTagT[]
    market: ConvertCurrencyMarketT
}

export interface ConvertCurrencyResponseT {
    currencies: ConvertCurrencyT[]
    consumeCurrency: ConvertCurrencyT
}

interface Props {
    symbol?: string,
    options?: {
        enabled?: boolean
    }
}

const getFn = ({ symbol }: Props) =>
    ApiRequest.get<ConvertCurrencyResponseT, Error>(endpoints.convert(symbol))

export default function useGetCurrenciesQuery({ symbol, options }: Props) {
    return useQuery({
        queryKey: ['convert-currencies', symbol],
        queryFn: () => getFn({ symbol: symbol || '' }),
        refetchInterval: false,
        refetchOnWindowFocus: false,
        enabled: options?.enabled,
        staleTime: 30000 // Cache for 30 seconds
    })
}