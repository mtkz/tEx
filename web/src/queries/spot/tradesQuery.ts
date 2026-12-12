import { ApiRequest, endpoints } from "@/utils";
import { useQuery } from "@tanstack/react-query";

export enum Side {
  sell = "SELL",
  buy = "BUY",
}
export interface Trade {
  id: string;
  price: string;
  amount: string;
  time: string;
  side: Side;
  quoteAmount: string;
  market: string;
}
interface TradesResponse {
  trades: Trade[];
}

function getTrades(market: string, limit?: number) {
  return ApiRequest.get<TradesResponse, unknown>(endpoints.trades(market), {
    params: { limit },
  });
}

export const useTradesQuery = ({
  market,
  limit,
}: {
  market: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ["trades", market],
    queryFn: () => getTrades(market, limit),
    enabled: !!market,
    refetchOnWindowFocus: false,
  });
};
