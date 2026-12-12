import { ApiRequest, endpoints } from '@/utils'
import { useQuery } from '@tanstack/react-query'

type QuotesT = {
  zeroFees: boolean
}

export interface quotesQueryResponseI {
  quotes: Record<string,QuotesT>
}

const getFn = () => ApiRequest.get<quotesQueryResponseI, Error>(endpoints.marketQuotes)

export default function useGetQuotesQuery() {
  return useQuery({
    queryKey: ['get-quotes'],
    queryFn: getFn
  })
}
