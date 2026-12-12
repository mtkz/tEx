import { ApiRequest, endpoints, Tag } from "@/utils";
import { useQuery } from "@tanstack/react-query";

export type WithdrawStatus = "Submitted" | "Pending" | "Succeeded" | "Canceled"

interface CurrencyDetails {
    name: string;
    symbol: string;
    contractAddress: string;
    withdrawable: boolean;
    depositable: boolean;
    feeWithdraw: string;
    minimumWithdraw: string;
    minimumDeposit: string;
    tags: Tag[];
    networkName: string;
    networkSymbol: string;
    supportsMemo: boolean;
    requiredMemo: boolean;
    iconUrl: string;
    depositCrediting: number;
    depositExpectedArrival: number;
    withdrawExpectedArrival: number;
}

export interface WithdrawResponseT {
    id: string;
    currency: CurrencyDetails;
    to: string;
    toMemo: string;
    amount: string;
    fee: string;
    finalAmount: string;
    status: WithdrawStatus;
    hash: string;
    remark: string;
    description: string;
    createdAt: string;
    total: string;
    cancelTtl: string
}

function getWithdraw(id: string) {
    return ApiRequest.get<WithdrawResponseT, Error>(endpoints.withdrawal(id))
}

export function useWithdrawQuery(id: string) {
    return useQuery({
        queryKey: ["withdrawal", id],
        queryFn: () => getWithdraw(id),
        enabled: !!id
    })

}