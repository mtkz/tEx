import { ApiRequest, endpoints, PaginatedResponse } from "@/utils";
import { useQuery } from "@tanstack/react-query";

export interface Convert {
  id: string;
  consumeAmount: string;
  receivedAmount: string;
  fee: string;
  price: string;
  rate: string;
  consumeSymbol: string;
  receivedSymbol: string;
  createdAt: string;
}

type Params = Partial<{
  market: string;
  page: number;
  perPage: number;
  startDate?: string;
  endDate?: string;
}>;

type ConvertResponse = PaginatedResponse<Convert, "converts">;

function getConverts(params: Params) {
  return ApiRequest.get<ConvertResponse, Error>(endpoints.convertHistory, {
    params,
  });
}

export const useConvertHistoryQuery = (params: Params, enabled: boolean) => {
  return useQuery({
    queryKey: ["convertHistory", params],
    queryFn: () => getConverts(params),
    enabled,
  });
};
