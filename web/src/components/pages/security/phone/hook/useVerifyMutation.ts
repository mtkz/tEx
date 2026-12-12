import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"

// ------------------
// Types
// ------------------

export type BodyT = {
    trackId: string,
    newPhoneCode: string,
    oldPhoneCode?: string,
    emailCode?: string,
    twoFaCode?: string
}

// ------------------
// Main Request Function
// ------------------

function postFn(data: BodyT) {

    return ApiRequest.post<unknown, Error>(endpoints.phone('verify'), data)
}

// ------------------
// React Query Hook
// ------------------

export const useVerifyMutation = () => {
    return useMutation({ mutationFn: postFn })
}