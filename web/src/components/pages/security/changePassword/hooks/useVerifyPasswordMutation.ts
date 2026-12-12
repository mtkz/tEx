import { ApiRequest, endpoints } from "@/utils";
import { useMutation } from "@tanstack/react-query";

// ------------------
// Types
// ------------------

export interface BodyT {
    trackId: string,
    emailCode?: string,
    phoneCode?: string,
    twoFCode?: string
}

// ------------------
// Main Request Function
// ------------------

const postFn = (data:BodyT) => {
    return ApiRequest.post<unknown, Error>(endpoints.changePassword('verify'), data)
}

// ------------------
// React Query Hook
// ------------------

export default function useVerifyPasswordMutation() {
    return useMutation({ mutationFn: postFn })
}
