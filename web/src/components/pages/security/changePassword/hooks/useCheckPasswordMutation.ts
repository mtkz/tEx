import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'

// ------------------
// Types
// ------------------

export interface BodyT {
    oldPassword: string,
    newPassword: string
}

export interface ResponseT {
    trackId: string,
    emailEnabled: boolean,
    phoneEnabled: boolean,
    enable2f: boolean,
    showEmail: string,
    showPhone: string
}

// ------------------
// Main Request Function
// ------------------

const postFn = (data: BodyT) => {
    return ApiRequest.post<ResponseT, Error>(endpoints.changePassword('check'), data)
}

// ------------------
// React Query Hook
// ------------------

export default function useCheckPasswordMutation() {
    return useMutation({ mutationFn: postFn })
}
