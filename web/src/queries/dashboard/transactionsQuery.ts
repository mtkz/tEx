import { ApiRequest, endpoints, Error, PaginatedResponse } from "@/utils";
import { useQuery } from "@tanstack/react-query";


type Params = Partial<{
    symbol: string;
    startDate: string;
    endDate: string;
    page: number;
    perPage: number
}>

export interface Transaction {
    type: "Withdraw" | "Deposit";
    typeId: string;
    amount: string;
    createdAt: string;
    symbol: string;
}


type TransactionResponse = PaginatedResponse<Transaction, "transactions">


function getTransactions(params: Params) {
    return ApiRequest.get<TransactionResponse, Error>(endpoints.transactions, { params })
}

export const useTransactionsQuery = (params: Params) => {
    return useQuery({
        queryKey: ["transactions", params],
        queryFn: () => getTransactions(params)
    })
}