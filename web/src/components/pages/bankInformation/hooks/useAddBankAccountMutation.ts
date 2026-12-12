import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'
import { AxiosError } from 'axios'

interface BodyT {
    cardNumber: string
}

const postFn = (data:BodyT) => ApiRequest.post<unknown, AxiosError>(endpoints.userKyc('cards'), data)

export default function useAddBankAccountMutation() {
  return useMutation({
    mutationFn: postFn
  })
}
