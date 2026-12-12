import { CurrencyTypeT } from "@/components/pages/dashboard/components/RecentTransactionHistoryTable";
import { ApiRequest, endpoints, PaginatedResponse } from "@/utils";
import { useQuery } from "@tanstack/react-query";

interface Params {
  symbol: string;
  startDate: string;
  endDate: string;
  page: number;
  perPage: number;
  currency_type: CurrencyTypeT
}

interface WithdrawParams extends Params {
  network: string;
}

interface Tag {
  id: string;
  slug: string;
  title: string;
}

export interface Currency {
  id: string;
  name: string;
  symbol: string;
  iconUrl: string;
  tags: Tag[];
  type: 'Fiat' | 'Crypto'
}

export interface Transaction {
  id: number;
  symbol: string;
  currency: Currency;
  address: string;
  network: string;
  amount: string;
  status: string;
  hash: string;
  createdAt: string;
}

type WithdrawsResponse = PaginatedResponse<Transaction, "withdraws">;
type DepositsResponse = PaginatedResponse<Transaction, "deposits">;

function getWithdrawals(params: Partial<WithdrawParams>) {
  return ApiRequest.get<WithdrawsResponse, Error>(endpoints.withdrawals(), {
    params,
  });
}

export function useWithdrawalsQuery(
  params: Partial<WithdrawParams>,
  enabled: boolean = false
) {
  return useQuery({
    queryKey: ["withdrawals", params],
    queryFn: () => getWithdrawals(params),
    enabled,
  });
}

function getDeposits(params: Partial<Params>) {
  return ApiRequest.get<DepositsResponse, Error>(endpoints.deposits, {
    params,
  });
}

export function useDepositsQuery(
  params: Partial<Params>,
  enabled: boolean = false
) {
  return useQuery({
    queryKey: ["deposits", params],
    queryFn: () => getDeposits(params),
    enabled,
  });
}
