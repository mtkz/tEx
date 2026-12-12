import { ApiRequest, endpoints } from '@/utils'
import { useQuery } from '@tanstack/react-query'

export type NetworkT = {
    id: string,
    name: string,
    status: string,
    symbol: string,
    withdrawable: boolean,
    depositable: boolean,
    feeWithdraw: string,
    minimumDeposit: string,
    minimumWithdraw: string,
    depositCrediting: number,
    depositExpectedArrival: number,
    withdrawExpectedArrival: number,
    iconUrl: string,
    scannerUrl: string,
    supportsMemo: boolean,
    requiredMemo: boolean,
    precision: number
}

type ResponseT = {
    networks: NetworkT[]
}

const getFn = (cryptoSymbol: string) => ApiRequest.get<ResponseT, Error>(endpoints.publicNetworkList(cryptoSymbol))

export default function useGetAllNetworksQuery(cryptoSymbol: string) {
    return useQuery({
        queryKey: ['Networks', cryptoSymbol],
        queryFn: () => getFn(cryptoSymbol),
        enabled: Boolean(cryptoSymbol) //only run when truthy
    })
}
