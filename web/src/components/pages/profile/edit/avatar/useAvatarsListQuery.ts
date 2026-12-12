'use client'
import { ApiRequest, endpoints } from "@/utils"
import { useQuery } from "@tanstack/react-query"

export type AvatarItemT = {
    id: number | string,
    url: string
}

interface AvatarsListT {
  avatar: AvatarItemT[];
}


function getAvatars() {
    return ApiRequest.get<AvatarsListT, unknown>(endpoints.avatar);
}

export const useAvatarsListQuery = () => {
    return useQuery<AvatarsListT>({
        queryKey: ['avatars'],
        queryFn: () => getAvatars(),
        // staleTime: 1000 * 60, // 1 min
        refetchOnWindowFocus: false,
    });
}