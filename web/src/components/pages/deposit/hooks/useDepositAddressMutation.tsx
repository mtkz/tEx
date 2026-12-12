import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'

interface BodyT {
    networkSymbol: string,
    currencySymbol: string
}

interface Tag {
    id: string
    slug: string
    title: string
}

interface Currency {
    name: string
    symbol: string
    contractAddress: string
    withdrawable: boolean
    depositable: boolean
    feeWithdraw: string
    minimumWithdraw: string
    minimumDeposit: string
    tags: Tag[]
    networkName: string
    networkSymbol: string
    supportsMemo: boolean
    requiredMemo: boolean
    iconUrl: string
    depositCrediting: number
    depositExpectedArrival: number
    withdrawExpectedArrival: number
}

export interface ResponseT {
    address: string
    memo: string
    currency: Currency
}

const postFn = (data:BodyT) => ApiRequest.post<ResponseT, Error>(endpoints.depositAddress, data)

export default function useDepositAddressMutation() {
    return useMutation({ mutationFn: postFn })
}
