import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'

export type FiatWithdrawToTypeT = 'CARDID'

interface BodyT {
    symbol: string,
    network: string,
    to: string,
    toType: FiatWithdrawToTypeT,
    amount: string
}

export interface FiatWithdrawCheckResponseT {
    trackId: string,
    emailEnabled: boolean,
    mobileEnabled: boolean,
    twoFaEnabled: boolean,
    showEmail: string,
    showMobile: string
}

const postFn = (data: BodyT) => ApiRequest.post<FiatWithdrawCheckResponseT, Error>(endpoints.withdrawals('check'), data)

export default function useFiatWithdrawCheckMutation() {
    return useMutation({ mutationFn: postFn })
}
