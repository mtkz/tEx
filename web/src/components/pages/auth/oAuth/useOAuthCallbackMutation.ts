import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'

interface BodyT {
    code: string,
    state: string
}

interface ResponseT {
    trackId: string,
    enable2f: boolean,
    emailEnabled: boolean,
    phoneEnabled: boolean,
    showEmail: string,
    showMobile: string
}

const postFn = (data: BodyT) => {
    return ApiRequest.post<ResponseT, Error>(endpoints.oAuthCallback('google'), data)
}

export default function useOAuthCallbackMutation() {
    return useMutation({ mutationFn: postFn })
}
