import { ApiRequest, endpoints } from '@/utils'
import { useQuery } from '@tanstack/react-query'

interface TagT {
  id: string
  slug: string
  titleEn: string
  titleFa: string
}

export interface CoinPriceResponseT {
  market: string
  close: string
  open: string
  high: string
  low: string
  volume: string
  quoteVolume: string
  iconUrl: string,
  baseSymbol: string
  baseName: string
  tags: TagT[]
  Open7: string
  Open30: string
  Open90: string
  Open365: string
}

interface UseGetCoinPriceQueryProps {
    market: string,
    options?: {isEnabled: boolean}
}

const getFn = ({market}:UseGetCoinPriceQueryProps) => ApiRequest.get<CoinPriceResponseT, Error>(endpoints.tickerPerMarket(market))

export default function useGetCoinPriceQuery({market, options}:UseGetCoinPriceQueryProps) {
  return useQuery({
    queryKey: ['coinPriceQuery'],
    queryFn: () => getFn({market}),
    enabled: options?.isEnabled
  })
}
