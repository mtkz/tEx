import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"

// ------------------
// Types
// ------------------

export type CreatePhoneBodyT = {
    phone: string
}

interface CreatePhoneResponse {
    trackId: string,
    enable2f: boolean,
    emailEnabled: boolean,
    phoneEnabled: boolean,
    showEmail: string,
    showPhone: string
}

// ------------------
// Main Request Function
// ------------------

function postFn(data: CreatePhoneBodyT) {

    return ApiRequest.post<CreatePhoneResponse, Error>(endpoints.phone('create'), data)
}

// ------------------
// React Query Hook
// ------------------

export const useCreatePhoneMutation = () => {
    return useMutation({ mutationFn: postFn })
}