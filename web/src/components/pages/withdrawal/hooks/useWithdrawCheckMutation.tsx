import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'

export type WithdrawToTypeT = 'ADDRESS' | 'EMAIL' | 'PHONE' | 'UID'

interface BodyT {
    symbol: string,
    network?: string,
    to: string,
    toType: WithdrawToTypeT,
    memo?: string,
    amount: string,
    remark?: string
}

export interface WithdrawCheckResponseT {
    trackId: string,
    emailEnabled: boolean,
    mobileEnabled: boolean,
    twoFaEnabled: boolean,
    showEmail: string,
    showMobile: string
}

const postFn = (data: BodyT) => ApiRequest.post<WithdrawCheckResponseT, Error>(endpoints.withdrawals('check'), data)

export default function useWithdrawCheckMutation() {
    return useMutation({ mutationFn: postFn })
}
