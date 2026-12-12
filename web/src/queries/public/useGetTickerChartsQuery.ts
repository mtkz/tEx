import { ApiRequest, endpoints } from "@/utils";
import { useQuery } from "@tanstack/react-query";

type ChartT = Record<string, string>

type TickerChartsResponseT = {
    charts: ChartT
}

interface GetFnProps {
    markets: string | undefined,
    options?: {enabled?: boolean}
}

const getFn = ({markets}:GetFnProps) => ApiRequest.get<TickerChartsResponseT, Error>(endpoints.svg24(markets || ''))

export default function useGetTickerChartsQuery({markets, options}:GetFnProps) {
  return useQuery({
    queryKey:['tickerPrice', markets],
    queryFn: () => getFn({markets}),
    enabled: options?.enabled
  })
}
