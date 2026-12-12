import { useAuthStore } from "@/components/pages/auth/authStore";
import { ApiRequest, endpoints, Error } from "@/utils";
import { useQuery } from "@tanstack/react-query";

type TagsT = {
  id: string,
  slug: string,
  title: string
}

export interface BalanceT {
  symbol: string;
  name: string
  total: string;
  available: string;
  fiatBalance: string;
  frozen: string;
  iconUrl: string;
  tags: TagsT[];
  type: 'Crypto' | 'Fiat'
}

export interface BalancesResponse {
  balances: BalanceT[];
}

function getBalances(symbols?: string, fiatSymbol?: string) {
  return ApiRequest.get<BalancesResponse, Error>(endpoints.balances, {
    params: { symbols, fiatSymbol },
  });
}

interface UseBalancesQueryProps {
  symbols?: string,
  fiatSymbol?: string,
  isInterval?: boolean
}

export const useBalancesQuery = ({symbols, isInterval = true, fiatSymbol}:UseBalancesQueryProps = {}) => {
  const { isLoggedIn } = useAuthStore();

  return useQuery({
    queryKey: ["balances", symbols, fiatSymbol],
    queryFn: () => getBalances(symbols, fiatSymbol),
    refetchInterval: isInterval
      ? process.env.NEXT_PUBLIC_BALANCE_INTERVAL
        ? +process.env.NEXT_PUBLIC_BALANCE_INTERVAL
        : 10000
      : false,
    enabled: isLoggedIn
  });
};
