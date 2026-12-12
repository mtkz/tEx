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

export interface SendCodePostBody {
    trackId: string
}

export interface ResetPassVerifyPostBody extends SendCodePostBody {
    code: string
    twoFaCode?: string
}

export interface ResetPassApplyPostBody extends SendCodePostBody {
    newPass: string
}

export type ResetPassBody =
    | UserInfoPostBody
    | SendCodePostBody
    | ResetPassVerifyPostBody
    | ResetPassApplyPostBody

interface ResetPassResponse {
    trackId: string
    showEmail: string
    showMobile: string
    enable2f: boolean,
}

// ------------------
// Type Guards
// ------------------

function isUserInfoPostBody(data: ResetPassBody): data is UserInfoPostBody {
    return 'captcha' in data && ('email' in data || 'mobile' in data)
}

function isSendCodePostBody(data: ResetPassBody): data is SendCodePostBody {
    return 'trackId' in data
}

function isResetPassVerifyPostBody(data: ResetPassBody): data is ResetPassVerifyPostBody {
    return 'code' in data && 'trackId' in data
}

function isResetPassApplyPostBody(data: ResetPassBody): data is ResetPassApplyPostBody {
    return 'newPass' in data
}

// ------------------
// Main Request Function
// ------------------

function postResetPass(data: ResetPassBody) {

    let type: string | undefined

    if (isUserInfoPostBody(data)) {
        type = 'check'
    } 
    else if (isResetPassVerifyPostBody(data)) {
        type = 'verify'
    } 
    else if (isResetPassApplyPostBody(data)) {
        type = 'apply'
    }
    else if (isSendCodePostBody(data)) {
        type = 'send-code'
    } 

    return ApiRequest.post<ResetPassResponse, Error>(endpoints.resetPass(type), data)
}

// ------------------
// React Query Hook
// ------------------

export const useResetPassMutation = () => {
    return useMutation({ mutationFn: postResetPass })
}