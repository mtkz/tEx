'use client'
import { useForm, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { addToast, Skeleton } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { CustomButton } from "@/components/elements/CustomButton";
import { useTwoFaStore } from "./useTwoFaStore";
import { useTwoFaMutation, VerifyPostBody } from "./useTwoFaMutation";
import { ContentTitle } from "./ContentTitle";
import { SecrectCodeInput } from "../../auth/SecrectCodeInput";
import { otpCodeSchema } from "../../auth/fieldSchemas";
import { useParams, useRouter } from "next/navigation";
import { ROUTES } from "@/utils/routes";
import { useEffect } from "react";

// ✅ Schema generator
const getSchema = (requireEmail: boolean, requirePhone: boolean, requireOld2f: boolean) => {
    return yup.object({
        new2fCode: otpCodeSchema(true),
        emailCode: requireEmail
            ? otpCodeSchema(true)
            : yup.string().optional(),
        phoneCode: requirePhone
            ? otpCodeSchema(true)
            : yup.string().optional(),
        old2fCode: requireOld2f
            ? otpCodeSchema(true)
            : yup.string().optional(),
    });
};

type GetSchemaT = yup.InferType<ReturnType<typeof getSchema>>

interface TwoFaFormProps {
    requireOld2f?: boolean;
    isUnbind?: boolean
}

export const TwoFaForm = ({ requireOld2f = false, isUnbind }: TwoFaFormProps) => {
    const { t } = useTranslation("auth");
    const { mutate: enable2FAMutate, isPending } = useTwoFaMutation(isUnbind);
    const { mutate: check2FAMutate, isPending: isCheckLoading } = useTwoFaMutation(isUnbind);
    const { mutate: sendEmailCodeMutate } = useTwoFaMutation(isUnbind);
    const { mutate: sendPhoneCodeMutate } = useTwoFaMutation(isUnbind);

    // ✅ Read conditions from store
    const { verificationMethod: { showEmail, showMobile }, trackID, reset, setVerificationMethod, setTrackID } = useTwoFaStore();

    const requireEmail = !!showEmail;
    const requirePhone = !!showMobile;

    const methods = useForm({
        resolver: yupResolver(getSchema(requireEmail, requirePhone, requireOld2f)),
        mode: "onBlur",
    });

    const { push } = useRouter()
    const { method } = useParams()

    // 🔁 resend handlers
    const handleResendEmail = () => {
        return new Promise<void>((resolve, reject) => {
            sendEmailCodeMutate(
                { trackId: trackID, type: "EMAIL" },
                {
                    onSuccess: () => {
                        addToast({
                            title: t("verifyPageMessages.info", { method: t("email") }),
                            color: "foreground",
                        });
                        resolve()
                    },
                    onError: (error) => {
                        addToast({
                            title: error.message,
                            color: "danger",
                        });
                        reject(error)
                    },
                }
            );
        })
    };

    const handleResendPhone = () => {
        return new Promise<void>((resolve, reject) => {
            sendPhoneCodeMutate(
                { trackId: trackID, type: "PHONE" },
                {
                    onSuccess: () => {
                        addToast({
                            title: t("verifyPageMessages.info", { method: t("mobile") }),
                            color: "foreground",
                        });
                        resolve()
                    },
                    onError: (error) => {
                        addToast({
                            title: error.message,
                            color: "danger",
                        });
                        reject(error)
                    },
                }
            );
        })
    };

    const onSubmit = (data: GetSchemaT) => {
        const payload: VerifyPostBody = {
            trackId: trackID || '',
            ...(isUnbind ? { twoFCode: data.new2fCode ?? '' } : { new2fCode: data.new2fCode ?? '' }),
            ...(requireEmail ? { emailCode: data.emailCode ?? undefined } : {}),
            ...(requirePhone ? { phoneCode: data.phoneCode ?? undefined } : {}),
            ...(requireOld2f ? { old2fCode: data.old2fCode ?? undefined } : {}),
        };

        enable2FAMutate(payload, {
            onSuccess: () => {
                addToast({ title: t(`security:twoFA.${method}`), color: "success" });
                reset();
                setTimeout(() => push(ROUTES.security), 1000);
            },
            onError: (error) => {
                addToast({ title: error.message, color: "danger" });
            },
        });
    };


    useEffect(() => {
        if (isUnbind) {
            check2FAMutate({ init: true }, {
                onSuccess: (response) => {
                    setTrackID(response.trackId)
                    setVerificationMethod({
                        showEmail: response.showEmail,
                        showMobile: response.showPhone,
                    })
                }
            })
        }
    }, [])

    return (
        <div className="space-y-8 max-w-[520px]">
            <ContentTitle text="twoFaFromTitle" />

            <FormProvider {...methods}>
                <form
                    onSubmit={methods.handleSubmit(onSubmit)}
                    className="flex flex-col gap-6"
                >
                    {
                        isUnbind && isCheckLoading
                            ?
                            <>
                                <Skeleton className="h-12 w-full rounded-small" />
                                <Skeleton className="h-12 w-full rounded-small" />
                            </>
                            :
                            <>
                                {/* Conditional Email code */}
                                {requireEmail && (
                                    <SecrectCodeInput
                                        name="emailCode"
                                        verificationWith={{ method: "email", value: showEmail }}
                                        isEndContent
                                        onSubmitHnadler={handleResendEmail}
                                    />
                                )}

                                {/* Conditional Phone code */}
                                {requirePhone && (
                                    <SecrectCodeInput
                                        name="phoneCode"
                                        verificationWith={{ method: "mobile", value: showMobile }}
                                        isEndContent
                                        onSubmitHnadler={handleResendPhone}
                                    />
                                )}

                                {/* Old 2FA code (conditional, passed from parent) */}
                                {requireOld2f && (
                                    <SecrectCodeInput
                                        name="old2fCode"
                                        timePrefix="current"
                                        verificationWith={{ method: t('security:googleAuthenticator'), value: "" }}
                                        description='security:googleCodeInputDes'
                                        isPasteBtn isEndContent
                                    />
                                )}

                                {/* New 2FA code (always required) */}
                                <SecrectCodeInput
                                    name="new2fCode"
                                    timePrefix={requireOld2f ? 'new' : undefined}
                                    verificationWith={{ method: requireOld2f ? t('security:googleAuthenticator') : '2FA', value: "" }}
                                    description='security:googleCodeInputDes'
                                    isPasteBtn isEndContent
                                />
                            </>
                    }

                    <CustomButton color="primary" type="submit" isLoading={isPending} isDisabled={isCheckLoading}>
                        {isUnbind ? t("security:unbind") : t("common:enable")}
                    </CustomButton>
                </form>
            </FormProvider>
        </div>
    );
};