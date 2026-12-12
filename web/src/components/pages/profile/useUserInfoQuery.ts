'use client'
import { ApiRequest, endpoints } from "@/utils"
import { useQuery } from "@tanstack/react-query"
import { useAuthStore } from "../auth/authStore";

export interface UserInfoT {
    uid: string;
    twoFaEnabled: boolean;
    showEmail: string;
    showPhone: string;
    cleanEmail: string;
    cleanPhone: string;
    emailEnabled: boolean;
    mobileEnabled: boolean;
    username: string;
    registerTime: string
}


function getUserInfo(token: string) {
    return ApiRequest.get<UserInfoT, unknown>(endpoints.userInfo, { headers: { Authorization: token } });
}

export const useUserInfoQuery = () => {
    const token = useAuthStore(state => state.token)
    return useQuery<UserInfoT>({
        queryKey: ['UserInfo'],
        queryFn: () => getUserInfo(token as string),
        // staleTime: 1000 * 60, // 1 min
        refetchOnWindowFocus: false,
    });
}