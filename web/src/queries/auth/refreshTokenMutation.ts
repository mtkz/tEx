import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"



export interface RefreshTokenResponse {
    newRefreshToken: string,
    newAccessToken: string,
    refreshTokenTtl: string,
    accessTokenTtl: string
}

function postRefreshToken(refreshToken: string) {
    return ApiRequest.post<RefreshTokenResponse, Error>(endpoints.refreshToken, { refreshToken })
}

export const useRefreshTokenMutation = () => {
    return useMutation({ mutationFn: postRefreshToken })
}