import { ApiRequest, endpoints } from "@/utils"
import { useQuery } from "@tanstack/react-query"

export interface NetworkT {
    name: string,
    symbol: string,
    withdrawable: boolean,
    depositable: boolean,
    iconUrl: string,
}

export interface CurrencyT {
    id: string,
    name: string,
    symbol: string,
    iconUrl: string,
    tag: string
}

export interface CurrencyNetworksResponseT {
    currency: CurrencyT,
    networks: NetworkT[]
}

type ParamT = string | undefined

function getNetworks(param: ParamT) {
    return ApiRequest.get<CurrencyNetworksResponseT, unknown>(endpoints.network(param), { params: param });
}

export const useNetworkQuery = (param: ParamT) => {
    return useQuery<CurrencyNetworksResponseT>({
        queryKey: ['currencyNetworks', param],
        queryFn: () => getNetworks(param),
        // staleTime: 1000 * 60, // 1 min
        refetchOnWindowFocus: false,
    });
}