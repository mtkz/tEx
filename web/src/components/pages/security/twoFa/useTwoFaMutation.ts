import { ApiRequest, endpoints } from "@/utils"
import { useMutation } from "@tanstack/react-query"
import Cookies from "js-cookie"

// ------------------
// Types
// ------------------


export interface SendCodePostBody {
    trackId: string
    type: "EMAIL" | "PHONE"
}

export interface InitPostBody {
    init: boolean
}

export interface VerifyPostBody extends Omit<SendCodePostBody, 'type'> {
    new2fCode?: string,
    twoFCode?: string,
    old2fCode?: string,
    emailCode?: string,
    phoneCode?: string
}

export type TwoFaBody =
    | SendCodePostBody
    | VerifyPostBody
    | InitPostBody

interface TwoFaResponse {
    trackId: string
    secretKey: string
    showEmail: string
    showPhone: string,
    emailEnabled: boolean,
    phoneEnabled: boolean,
    url: string
}

// ------------------
// Type Guards
// ------------------

function isSendCodePostBody(data: TwoFaBody): data is SendCodePostBody {
    return 'type' in data
}

function isVerifyPostBody(data: TwoFaBody): data is VerifyPostBody {
    return 'new2fCode' in data || 'twoFCode' in data
}

function isInitPostBody(data: TwoFaBody): data is InitPostBody {
    return 'init' in data
}

// ------------------
// Main Request Function
// ------------------

function postTwoFa(data: TwoFaBody, isUnbind?: boolean) {
    const token = Cookies.get('accessToken')

    if (isUnbind) {
        let type: string | undefined
        if (isInitPostBody(data)) {
            type = 'check'
        } else if (isVerifyPostBody(data)) {
            type = 'verify'
        } else if (isSendCodePostBody(data)) {
            type = 'send-code'
        }
        return ApiRequest.post<TwoFaResponse, Error>(endpoints.unbindTwoFa(type), type === 'check' ? undefined : data, { headers: { Authorization: token } })
    }

    if (isInitPostBody(data)) {
        ApiRequest.post<TwoFaResponse, Error>(endpoints.twoFa(), undefined, { headers: { Authorization: token } })
    }

    let type: string | undefined

    if (isVerifyPostBody(data)) {
        type = 'verify'
    } else if (isSendCodePostBody(data)) {
        type = 'send-code'
    }

    return ApiRequest.post<TwoFaResponse, Error>(endpoints.twoFa(type), data, { headers: { Authorization: token } })
}

// ------------------
// React Query Hook
// ------------------

export const useTwoFaMutation = (isUnbind?: boolean) => {
    return useMutation<TwoFaResponse, Error, TwoFaBody>({
        mutationFn: (data) => postTwoFa(data, isUnbind),
    })
}