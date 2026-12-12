import { ApiRequest, endpoints } from "@/utils";
import { useQuery } from "@tanstack/react-query";

export type sideT = "BUY" | "SELL";

export interface Order {
  id: string;
  status: string;
  market: string;
  side: sideT;
  type: string;
  price: string;
  stop: string;
  quantity: string;
  total: string;
  hasTpsl: boolean;
  finishedBase: string;
  finishedQuote: string;
  finishedFee: string;
  filledPercentage: number;
  createdAt: string;
}

export interface Trade {
  id: string;
  market: string;
  side: sideT;
  price: string;
  quantity: string;
  total: string;
  fee: string;
  role: string;
  createdAt: string;
}

interface OrdersResponse {
  pageCount: number;
  orders: Order[];
  trades: Trade[];
  openOrdersCount: string
}

interface SearchParamsProps {
  market?: string | null;
  side?: sideT | null;
  type?: string | null;
  status?: string | null;
  page?: number | null;
  perPage?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  role?: string | null;
  orderHistoryType: string;
}

function getOrders({
  endDate,
  market,
  page,
  perPage,
  side,
  startDate,
  type,
  role,
  orderHistoryType,
  status,
}: SearchParamsProps) {
  return ApiRequest.get<OrdersResponse, unknown>(
    endpoints.order(orderHistoryType),
    {
      params: {
        endDate,
        market,
        page,
        perPage,
        side,
        startDate,
        type,
        role,
        status,
      },
    }
  );
}

export const useOrdersQuery = (
  {
    endDate,
    market,
    page,
    perPage,
    side,
    startDate,
    status,
    type,
    role,
    orderHistoryType,
  }: SearchParamsProps,
  enabled: boolean = false
) => {
  return useQuery<OrdersResponse>({
    queryKey: [
      "orders",
      endDate,
      market,
      page,
      perPage,
      side,
      startDate,
      status,
      type,
      role,
      orderHistoryType
    ],
    queryFn: () =>
      getOrders({
        endDate,
        market,
        page,
        perPage,
        side,
        startDate,
        status,
        type,
        role,
        orderHistoryType,
      }),
    // staleTime: 1000 * 60, // 1 min
    refetchOnWindowFocus: true,
    refetchInterval: status === "OPEN" ? 5000 : false,
    refetchOnMount: true,
    enabled,

  });
};
