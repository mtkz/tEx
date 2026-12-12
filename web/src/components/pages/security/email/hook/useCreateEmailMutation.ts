import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"

// ------------------
// Types
// ------------------

export type CreateEmailBodyT = {
    email: string
}

interface CreateEmailResponse {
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

function postFn(data: CreateEmailBodyT) {

    return ApiRequest.post<CreateEmailResponse, Error>(endpoints.email('create'), data)
}

// ------------------
// React Query Hook
// ------------------

export const useCreateEmailMutation = () => {
    return useMutation<CreateEmailResponse, Error, CreateEmailBodyT>({
        mutationFn: (data) => postFn(data),
    })
}