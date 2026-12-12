'use client'
import { yupResolver } from '@hookform/resolvers/yup'
import React, { useState } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { linkEmailSchema, LinkEmailSchemaType } from '../schema/linkEmailSchema'
import { EmailInput } from '@/components/pages/auth/EmailInput'
import { SecrectCodeInput } from '@/components/pages/auth/SecrectCodeInput'
import { CustomButton } from '@/components/elements/CustomButton'
import { useTranslation } from 'react-i18next'
import { useSendCodeMutation } from '../hook/useSendCodeMutation'
import { useCreateEmailMutation } from '../hook/useCreateEmailMutation'
import { addToast } from '@heroui/react'
import { useUserInfoQuery } from '@/components/pages/profile/useUserInfoQuery'
import { useVerifyMutation } from '../hook/useVerifyMutation'
import { useRouter } from 'next/navigation'
import { ROUTES } from '@/utils/routes'

export const LinkEmailFrom = () => {

    const [trackID, setTrackID] = useState('')
    const [isCountdownFinish, setIsCountdownFinish] = useState({ isFinish: true, hasSent: false })

    const handleCountdownFinishStatus = (isFinish: boolean, hasSent: boolean) => {
        setIsCountdownFinish({ isFinish, hasSent })
    }

    const { t } = useTranslation('common')

    const { data: userInfoData } = useUserInfoQuery()
    const { mutateAsync: createEmailMutation } = useCreateEmailMutation()
    const { mutateAsync: sendCodeMutation } = useSendCodeMutation()
    const { mutate, isPending } = useVerifyMutation()

    const { push } = useRouter()

    const methods = useForm({
        resolver: yupResolver(linkEmailSchema(userInfoData?.twoFaEnabled || false))
    })

    const currentValues = useWatch({ control: methods.control })

    function onSubmit({ newEmailCode, phoneCode, twoFaCode }: LinkEmailSchemaType) {
        mutate(
            {
                newEmailCode: newEmailCode || '',
                phoneCode: phoneCode || '',
                trackId: trackID,
                ...(twoFaCode ? { twoFaCode } : {})
            },
            {
                onSuccess: () => {
                    addToast({
                        title: t("security:emailSuccess.link"),
                        color: 'success'
                    })
                    setTimeout(() => { push(ROUTES.security) }, 1000)
                },
                onError: (err) => {
                    addToast({
                        title: err.message,
                        color: 'danger'
                    })
                }
            })
    }

    function onPhoneSendCode() {
        return new Promise<void>((resolve, reject) => {
            sendCodeMutation(
                {
                    trackId: trackID,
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
                        reject()
                    }
                })
        })
    }

    async function onEmailSendCode() {
        try {
            const createEmailResponse = await createEmailMutation(
                { email: currentValues.email as string },
                {
                    onError: (err) => {
                        addToast({
                            title: err.message,
                            color: 'danger'
                        })
                    }
                }
            )
            await sendCodeMutation(
                {
                    trackId: createEmailResponse.trackId,
                    type: 'NEW_EMAIL'
                },
                {
                    onSuccess: () => {
                        setTrackID(createEmailResponse.trackId)
                        addToast({
                            title: t("auth:verifyPageMessages.info", { method: t("auth:email") }),
                            color: 'success'
                        })
                    },
                    onError: (err) => {
                        addToast({
                            title: err.message,
                            color: 'danger'
                        })
                    }
                }
            )
        } catch (err) {
            console.log('Error sending email code:', err)
            throw err
        }
    }

    return (
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className='space-y-8'>

                <EmailInput isDisabled={isCountdownFinish.hasSent && !isCountdownFinish.isFinish} />
                <SecrectCodeInput name='newEmailCode' verificationWith={{ method: 'email', value: '' }} isEndContent onSubmitHnadler={onEmailSendCode} onSendCodeHandlerChange={({ isFinish, hasSent }) => handleCountdownFinishStatus(isFinish, hasSent as boolean)} isDisabled={!currentValues.email} />
                <SecrectCodeInput name='phoneCode' verificationWith={{ method: 'mobile', value: userInfoData?.showPhone || '' }} isEndContent onSubmitHnadler={onPhoneSendCode} isDisabled={!trackID} />

                {
                    userInfoData?.twoFaEnabled &&
                    <SecrectCodeInput name='twoFaCode' verificationWith={{ method: '2FA', value: '' }} isPasteBtn isEndContent/>
                }

                <CustomButton type='submit' fullWidth color='primary' isDisabled={isPending} isLoading={isPending}>{t('auth:verify')}</CustomButton>

            </form>
        </FormProvider>
    )
}  
