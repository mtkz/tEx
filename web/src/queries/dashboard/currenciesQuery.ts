import { ApiRequest, endpoints } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { Currency } from "./walletQuery";

interface CurrenciesResponse {
  currencies: Currency[];
}

function getCurrencies() {
  return ApiRequest.get<CurrenciesResponse, Error>(endpoints.currencies);
}

export const useCurrenciesQuery = () => {
  return useQuery({
    queryKey: ["currencies"],
    queryFn: getCurrencies,
    gcTime: 1000 * 60 * 60,
    staleTime: 60 * 1000,
  });
};
