import { ApiRequest, endpoints } from "@/utils";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "../QueryClientProvider";

export enum OrderSide {
  BUY = "BUY",
  SELL = "SELL",
}
export enum OrderType {
  LIMIT = "LIMIT",
  MARKET = "MARKET",
  STOP_LIMIT = "STOP-LIMIT",
  STOP_MARKET = "STOP-MARKET",
}

interface GeneralOrderBody {
  market: string;
  side: OrderSide;
  type: OrderType;
}

export interface LimitOrderBody extends GeneralOrderBody {
  quantity: string;
  price: string;
  hasTpsl: boolean;
}
export interface StopLimitOrderBody extends LimitOrderBody {
  stop: string;
}

export interface BuyMarketOrderBody extends Omit<GeneralOrderBody, "side"> {
  side: OrderSide.BUY;
  quoteLimit: string;
}
export interface SellMarketOrderBody extends GeneralOrderBody {
  side: OrderSide.SELL;
  quantity: string;
}
export type OrderBody =
  | LimitOrderBody
  | BuyMarketOrderBody
  | SellMarketOrderBody
  | StopLimitOrderBody;

interface OrderTrade {
  id: string;
  market: string;
  side: string;
  price: string;
  quantity: string;
  total: string;
  fee: string;
  role: string;
  createdAt: string;
}

interface OrderResponse {
  id: string;
  status: string;
  market: string;
  side: string;
  type: string;
  price: string;
  stop: string;
  stopPrice: string;
  quantity: string;
  total: string;
  hasTpsl: boolean;
  finishedBase: string;
  finishedQuote: string;
  finishedFee: string;
  filledPercentage: number;
  createdAt: string;
  trades: OrderTrade[];
}

function postOrder(data: OrderBody) {
  return ApiRequest.post<OrderResponse, Error>(endpoints.orders, {...data, market: data.market?.toUpperCase()});
}

export const useOrderMutation = (market: string) => {
  const symbols = market.split("_").join(",");
  const balanceKey = ["balances", symbols];
  const tradesKey = ["trades", market];

  return useMutation({ mutationFn: postOrder, onSuccess: () => { queryClient.invalidateQueries({ queryKey: balanceKey }); queryClient.invalidateQueries({ queryKey: tradesKey }) } });
};
