import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"
import { AxiosError } from "axios"

interface ConvertRateBodyT {
    consumeSymbol: string,
    receivedSymbol: string,
    amount: string
}

interface ConvertRateTagT {
    id: string
    slug: string
    title: string
}

interface ConvertRateMarketT {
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

interface ConvertRateCurrencyT {
    id: string
    name: string
    symbol: string
    iconUrl: string
    available: string
    fiatBalance: string
    tags: ConvertRateTagT[]
    market: ConvertRateMarketT
}

export interface ConvertRateResponseT {
    consumeCurrency: ConvertRateCurrencyT
    receivedCurrency: ConvertRateCurrencyT
    consumeAmount: string
    receivedAmount: string
    price: string
    rate: string
    trackId: string
    ttl: number,
    fee: string
}


const postFn = (data: ConvertRateBodyT) => ApiRequest.post<ConvertRateResponseT, AxiosError>(endpoints.convertRate, data)

export default function useConvertRateMutation() {
    return useMutation({
        mutationFn: postFn
    })
}
