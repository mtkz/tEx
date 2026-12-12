'use client'
import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"

// ------------------
// Types
// ------------------

export interface UserNamePostBody {
    username: string,
}

interface UserNameResponse {
    available: boolean
}

// ------------------
// Main Request Function
// ------------------

function postUserName(data: UserNamePostBody) {

    return ApiRequest.post<UserNameResponse, Error>(endpoints.usernameCheck, data)
}

// ------------------
// React Query Hook
// ------------------

export const useUserNameMutation = () => {
    return useMutation({ mutationFn: postUserName })
}