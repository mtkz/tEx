import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"

// ------------------
// Types
// ------------------

type SendCodeInputT = 'NEW_EMAIL' | 'OLD_EMAIL' | 'PHONE'

type SendCodeBodyT = {
    trackId: string,
    type: SendCodeInputT
}

// ------------------
// Main Request Function
// ------------------

function postFn(data: SendCodeBodyT) {

    return ApiRequest.post<unknown, Error>(endpoints.email('send-code'), data)
}

// ------------------
// React Query Hook
// ------------------

export const useSendCodeMutation = () => {
    return useMutation({ mutationFn: postFn })
}