'use client'
import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"
import Cookies from "js-cookie"

// ------------------
// Types
// ------------------

export interface UserInfoPutBody {
    gender?: string,
    birthday?: string,
    bio?: string,
    username?: string,
    avatarId?: number | string,
}

// ------------------
// Main Request Function
// ------------------

function putUserInfo(data: UserInfoPutBody) {
    const token = Cookies.get('accessToken')
    return ApiRequest.put<unknown, Error>(endpoints.profile, data, { headers: { Authorization: token } })
}

// ------------------
// React Query Hook
// ------------------

export const useUserInfoMutation = () => {
    return useMutation({ mutationFn: putUserInfo })
}