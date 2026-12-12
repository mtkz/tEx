import { ApiRequest, endpoints } from "@/utils";
import { useMutation } from "@tanstack/react-query";

// ------------------
// Types
// ------------------

type SendType = 'EMAIL' | 'PHONE'

interface BodyT {
    trackId: string,
    type: SendType
}

// ------------------
// Main Request Function
// ------------------

const postFn = (data:BodyT) => {
    return ApiRequest.post<unknown, Error>(endpoints.changePassword('send-code'), data)
}

// ------------------
// React Query Hook
// ------------------

export default function useSendCodePasswordMutation() {
    return useMutation({ mutationFn: postFn })
}
