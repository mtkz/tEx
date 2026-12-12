import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'

export interface ConfirmConvertBodyT {
  trackId: string
}

 interface TagT {
  id: string
  slug: string
  title: string
}

 interface MarketT {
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

 interface CurrencyT {
  id: string
  name: string
  symbol: string
  iconUrl: string
  available: string
  fiatBalance: string
  tags: TagT[]
  market: MarketT
}

 export interface ConfirmConvertResponseT {
  id: string
  consumeAmount: string
  receivedAmount: string
  fee: string
  consumeCurrency: CurrencyT
  receivedCurrency: CurrencyT
  price: string
  rate: string
}

const postFn = (data:ConfirmConvertBodyT) => ApiRequest.post<ConfirmConvertResponseT, Error>(endpoints.convert(), data)

export default function useConfirmConvertMutation() {
  return useMutation({
    mutationFn: postFn
  })
}
