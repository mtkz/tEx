'use client'
import { yupResolver } from '@hookform/resolvers/yup'
import React from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { verifyChangePasswordSchema, VerifyChangePasswordSchemaType } from '../schema/verifyChangePasswordSchema'
import useVerifyPasswordMutation, { BodyT } from '../hooks/useVerifyPasswordMutation'
import { useChangePasswordStore } from '../hooks/useChangePasswordStore'
import { addToast } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'next/navigation'
import { ROUTES } from '@/utils/routes'
import { SecrectCodeInput } from '@/components/pages/auth/SecrectCodeInput'
import { CustomButton } from '@/components/elements/CustomButton'
import useSendCodePasswordMutation from '../hooks/useSendCodePasswordMutation'

export const VerifyPasswordChangeForm = () => {

    const { t } = useTranslation()

    const {
        emailEnabled,
        enable2f,
        phoneEnabled,
        showEmail,
        showPhone,
        trackId,
        reset
    } = useChangePasswordStore()

    const { mutate: verifyMutation, isPending } = useVerifyPasswordMutation()
    const { mutate: sendCodeMutation } = useSendCodePasswordMutation()

    const { push } = useRouter()

    const methods = useForm({
        resolver: yupResolver(verifyChangePasswordSchema(emailEnabled, phoneEnabled, enable2f))
    })

    function onSubmit(data: VerifyChangePasswordSchemaType) {
        const payload: BodyT = {
            ...(emailEnabled ? { emailCode: data.emailCode ?? undefined } : {}),
            ...(phoneEnabled ? { phoneCode: data.phoneCode ?? undefined } : {}),
            ...(enable2f ? { twoFCode: data.twoFCode ?? undefined } : {}),
            trackId
        }

        verifyMutation(
            payload,
            {
                onSuccess: () => {
                    addToast({
                        title: t('security:changePasswordSuccessMsg'),
                        color: 'success'
                    })
                    setTimeout(() => {
                        reset()
                        push(ROUTES.security)
                    }, 1500)
                },
                onError: (err) => {
                    addToast({
                        title: err.message,
                        color: 'danger'
                    })
                }
            }
        )
    }

    function onPhoneSendCode() {
        return new Promise<void>((resolve, reject) => {
            sendCodeMutation(
                {
                    trackId,
                    type: 'PHONE'
                },
                {
                    onSuccess: () => {
                        addToast({
                            title: t("auth:verifyPageMessages.info", { method: t("auth:mobile") }),
                            color: 'success'
                        })
                        resolve()
                    },
                    onError: (err) => {
                        addToast({
                            title: err.message,
                            color: 'danger'
                        })
                        reject(err)
                    }
                })
        })
    }

    function onEmailSendCode() {
        return new Promise<void>((resolve, reject) => {
            sendCodeMutation(
                {
                    trackId,
                    type: 'EMAIL'
                },
                {
                    onSuccess: () => {
                        addToast({
                            title: t("auth:verifyPageMessages.info", { method: t("auth:email") }),
                            color: 'success'
                        })
                        resolve()
                    },
                    onError: (err) => {
                        addToast({
                            title: err.message,
                            color: 'danger'
                        })
                        reject(err)
                    }
                })
        })
    }

    return (
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className='flex flex-col gap-6'>

                {emailEnabled && <SecrectCodeInput name='emailCode' verificationWith={{ method: 'email', value: showEmail }} onSubmitHnadler={onEmailSendCode} isEndContent />}
                {phoneEnabled && <SecrectCodeInput name='phoneCode' verificationWith={{ method: 'mobile', value: showPhone }} onSubmitHnadler={onPhoneSendCode} isEndContent />}
                {enable2f && <SecrectCodeInput name='twoFCode' verificationWith={{ method: '2FA', value: '' }} isPasteBtn isEndContent/>}

                <CustomButton color='primary' type='submit' className='mt-2' isLoading={isPending} isDisabled={isPending}>{t('auth:confirm')}</CustomButton>

            </form>
        </FormProvider>
    )
}
