import { ApiRequest, endpoints } from "@/utils";
import { useMutation } from "@tanstack/react-query";

export interface UserInfoPostBody {
    email?: string;
    mobile?: string;
    password: string;
    captcha: string

}
export interface GetCodePostBody {
    trackId: string;
}

export interface SendCodePostBody extends GetCodePostBody {
    code: string;
}

export type SignUpBody =
    | UserInfoPostBody
    | GetCodePostBody
    | SendCodePostBody

interface SignUpResponse {
    trackId: string;
    token: string;
    refreshToken: string,
    accessToken: string,
    refreshTokenTtl: string,
    accessTokenTtl: string
}

function isSendCodePostBody(data: SignUpBody): data is SendCodePostBody {
    return 'code' in data;
}

function isGetCodePostBody(data: SignUpBody): data is GetCodePostBody {
    return 'trackId' in data && !('code' in data);
}

function postSignUp(data: SignUpBody) {
    let type: string | undefined;

    if (isSendCodePostBody(data)) {
        type = 'verify';
    } else if (isGetCodePostBody(data)) {
        type = 'send-code';
    }

    return ApiRequest.post<SignUpResponse, Error>(endpoints.register(type), data);
}


export const useSignUpMutation = () => {
    return useMutation({ mutationFn: postSignUp });
};