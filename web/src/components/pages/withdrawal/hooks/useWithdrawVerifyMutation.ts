import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'

export type WithdrawVerifyBodyT = {
    trackId: string,
    code: string,
    twoFaCode: string
}

interface WithdrawVerifyResponse {
    id: string
}

const postFn = (data:WithdrawVerifyBodyT) => ApiRequest.post<WithdrawVerifyResponse, Error>(endpoints.withdrawals('verify'), data) 

export default function useWithdrawVerifyMutation() {
    return useMutation({ mutationFn: postFn })
}
