import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"

// ------------------
// Types
// ------------------

export interface UserInfoPostBody {
    email?: string
    mobile?: string
    captcha: string
}

export interface LoginPostBody {
    password: string
    trackId: string
}

export interface SendCodePostBody extends Omit<LoginPostBody, 'password'> {
    type: "EMAIL" | "PHONE"
}

export interface LoginVerifyPostBody extends Omit<LoginPostBody, 'password'> {
    code?: string
    twoFaCode?: string
}

export interface SsoLoginBody {
    type: 'SSO'
}

export interface SsoCheckLoginBody {
    trackId: string
}

export type LoginBody =
    | UserInfoPostBody
    | LoginPostBody
    | SendCodePostBody
    | LoginVerifyPostBody
    | SsoLoginBody
    | SsoCheckLoginBody

export interface LoginResponse {
    trackId: string
    token: string
    showEmail: string
    showMobile: string
    enabled2fa: boolean,
    expired: boolean,
    refreshToken: string,
    accessToken: string,
    refreshTokenTtl: string,
    accessTokenTtl: string,
    userUid: string
}

// ------------------
// Type Guards
// ------------------

function isUserInfoPostBody(data: LoginBody): data is UserInfoPostBody {
    return 'captcha' in data && ('email' in data || 'mobile' in data)
}

function isLoginPostBody(data: LoginBody): data is LoginPostBody {
    return 'password' in data
}

function isSendCodePostBody(data: LoginBody): data is SendCodePostBody {
    return 'trackId' in data && 'type' in data && (data.type === 'EMAIL' || data.type === 'PHONE')
}

function isLoginVerifyPostBody(data: LoginBody): data is LoginVerifyPostBody {
    return 'trackId' in data && ('code' in data || 'twoFaCode' in data)
}

function isSsoBody(data: LoginBody): data is SsoLoginBody {
    return 'type' in data && data.type === 'SSO'
}

function isSsoCheckLoginBody(data: LoginBody): data is SsoCheckLoginBody {
    return 'trackId' in data
}

// ------------------
// Main Request Function
// ------------------

function postLogin(data: LoginBody) {
    if (isSsoBody(data)) {
        return ApiRequest.post<LoginResponse, Error>(endpoints.login('sso'))
    }

    let type: string | undefined

    if (isUserInfoPostBody(data)) {
        type = 'check'
    } else if (isSendCodePostBody(data)) {
        type = 'send-code'
    } else if (isLoginVerifyPostBody(data)) {
        type = 'verify'
    } else if (isLoginPostBody(data)) {
        type = ''
    } else if (isSsoCheckLoginBody(data)) {
        type = 'sso/check'
    }


    return ApiRequest.post<LoginResponse, Error>(endpoints.login(type), data)
}

// ------------------
// React Query Hook
// ------------------

export const useLoginMutation = () => {
    return useMutation({ mutationFn: postLogin })
}