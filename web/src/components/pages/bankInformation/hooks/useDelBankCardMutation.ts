import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'
import { AxiosError } from 'axios'

interface ParamBodyT {
    id: string
}

const deleteFn = (data:ParamBodyT) => ApiRequest.delete<unknown, AxiosError>(endpoints.deleteBankCard(data.id))

export default function useDelBankCardMutation() {
  return useMutation({
    mutationFn: deleteFn
  })
}
