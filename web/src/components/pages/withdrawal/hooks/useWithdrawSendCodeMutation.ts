import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'

type BodyT = {
  trackId: string,
  type: string
}

const postFn = (data:BodyT) => ApiRequest.post<unknown, Error>(endpoints.withdrawals('send-code'), data)

export default function useWithdrawSendCodeMutation() {
  return useMutation({mutationFn: postFn})
}
