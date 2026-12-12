import { ApiRequest, endpoints, Error } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { MarketConfig } from "../spot/useMarketConfigQuery";

interface MarketsResponse {
  markets: MarketConfig[];
}

function getMarkets() {
  return ApiRequest.get<MarketsResponse, Error>(endpoints.markets);
}

export const useMarketsQuery = () => {
  return useQuery({
    queryKey: ["markets"],
    queryFn: () => getMarkets(),
    gcTime: 1000 * 60 * 60,
    staleTime: 60 * 1000,
  });
};
