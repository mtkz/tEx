'use client'
import { ApiRequest, endpoints } from "@/utils"
import { useQuery } from "@tanstack/react-query"
import { useAuthStore } from "../../auth/authStore";

export type ProfileInfoT = {
    gender: string,
    birthday: string,
    location: string,
    bio: string,
    avatar: number,
    avatarURL: string,
}


function getProfileInfo(token: string) {
    return ApiRequest.get<ProfileInfoT, unknown>(endpoints.profile, { headers: { Authorization: token } });
}

export const useProfileInfoQuery = () => {
    const token = useAuthStore(state => state.token)
    return useQuery<ProfileInfoT>({
        queryKey: ['profileInfo'],
        queryFn: () => getProfileInfo(token as string),
        enabled: !!token, // Prevents query from firing until token is available
        refetchOnWindowFocus: false,
    });
}