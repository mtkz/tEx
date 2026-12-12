import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"

// ------------------
// Types
// ------------------

type SendCodeInputT = 'NEW_PHONE' | 'OLD_PHONE' | 'EMAIL'

type SendCodeBodyT = {
    trackId: string,
    type: SendCodeInputT
}

// ------------------
// Main Request Function
// ------------------

function postFn(data: SendCodeBodyT) {

    return ApiRequest.post<unknown, Error>(endpoints.phone('send-code'), data)
}

// ------------------
// React Query Hook
// ------------------

export const useSendCodeMutation = () => {
    return useMutation({ mutationFn: postFn })
}