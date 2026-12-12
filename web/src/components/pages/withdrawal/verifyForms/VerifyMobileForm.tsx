'use client'
import React from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { SecrectCodeInput } from '@/components/pages/auth/SecrectCodeInput'
import { CustomButton } from '@/components/elements/CustomButton'
import { addToast } from '@heroui/react'
import { ROUTES } from '@/utils/routes'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import useWithdrawVerifyMutation, { WithdrawVerifyBodyT } from '../hooks/useWithdrawVerifyMutation'
import { WithdrawCheckResponseT } from '../hooks/useWithdrawCheckMutation'
import { yupResolver } from '@hookform/resolvers/yup'
import { withdrawVerifyMobileSchema, WithdrawVerifyMobileSchemaType } from '../schema/withdrawVerifyMobileSchema'
import useWithdrawSendCodeMutation from '../hooks/useWithdrawSendCodeMutation'

interface VerifyMobileFormProps {
    checkInfoData: WithdrawCheckResponseT
}

export const VerifyMobileForm = ({ checkInfoData }: VerifyMobileFormProps) => {
    const { trackId, twoFaEnabled, showMobile } = checkInfoData
    const { t } = useTranslation()
    const { push } = useRouter()

    const { mutate: verifyMutation, isPending } = useWithdrawVerifyMutation()
    const { mutate: sendCodeMutation } = useWithdrawSendCodeMutation()

    const methods = useForm({
        resolver: yupResolver(withdrawVerifyMobileSchema),
    })

    function onSubmit(data: WithdrawVerifyMobileSchemaType) {
        const payload: WithdrawVerifyBodyT = {
            code: data.phoneCode as string,
            twoFaCode: data.twoFaCode as string,
            trackId,
        }

        verifyMutation(payload, {
            onSuccess: (response) => {
                addToast({ title: t('withdraw:withdrawSuccessToast'), color: 'success' })
                push(ROUTES.walletHistory('withdrawal', `withdrawId=${response.id}`))
            },
            onError: (err) => {
                addToast({ title: err.message, color: 'danger' })
            },
        })
    }

    function onMobileSendCode() {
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

    return (
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-4 w-full">
                <SecrectCodeInput
                    name="phoneCode"
                    verificationWith={{ method: 'mobile', value: showMobile }}
                    onSubmitHnadler={onMobileSendCode}
                    isEndContent
                />
                {twoFaEnabled && <SecrectCodeInput name="twoFaCode" verificationWith={{ method: '2FA', value: '' }} isPasteBtn isEndContent/>}
                <CustomButton type="submit" color="primary" isLoading={isPending} isDisabled={isPending}>
                    {t('auth:confirm')}
                </CustomButton>
            </form>
        </FormProvider>
    )
}