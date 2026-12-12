import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'
import { AxiosError } from 'axios'

interface BodyT {
    nationalId: string,
    birthday: string
}

const postFn = (data:BodyT) => ApiRequest.post<unknown, AxiosError>(endpoints.userKyc(), data)

export default function useKycInfoMutation() {
    return useMutation({
        mutationFn: postFn
    })
}
