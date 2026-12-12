'use client'
import { yupResolver } from '@hookform/resolvers/yup'
import React, { useState } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { SecrectCodeInput } from '@/components/pages/auth/SecrectCodeInput'
import { CustomButton } from '@/components/elements/CustomButton'
import { useTranslation } from 'react-i18next'
import { useSendCodeMutation } from '../hook/useSendCodeMutation'
import { addToast } from '@heroui/react'
import { useUserInfoQuery } from '@/components/pages/profile/useUserInfoQuery'
import { useVerifyMutation } from '../hook/useVerifyMutation'
import { useRouter, useSearchParams } from 'next/navigation'
import { ROUTES } from '@/utils/routes'
import { useCreatePhoneMutation } from '../hook/useCreatePhoneMutation'
import { linkPhoneSchema, LinkPhoneSchemaType } from '../schema/linkPhoneSchema'
import { MobileInput } from '@/components/pages/auth/MobileInput'

export const LinkPhoneFrom = () => {

    const [trackID, setTrackID] = useState('')
    const [isCountdownFinish, setIsCountdownFinish] = useState({ isFinish: true, hasSent: false })

    const handleCountdownFinishStatus = (isFinish: boolean, hasSent: boolean) => {
        setIsCountdownFinish({ isFinish, hasSent })
    }

    const { t } = useTranslation('common')

    const { data: userInfoData } = useUserInfoQuery()
    const { mutateAsync: createPhoneMutation } = useCreatePhoneMutation()
    const { mutateAsync: sendCodeMutation } = useSendCodeMutation()
    const { mutate, isPending } = useVerifyMutation()

    const { push } = useRouter()
    const searchParams = useSearchParams()

    const methods = useForm({
        resolver: yupResolver(linkPhoneSchema(userInfoData?.twoFaEnabled || false)),
        defaultValues: {
            mobile: searchParams.get('phone') || ''
        }
    })

    const currentValues = useWatch({ control: methods.control })

    function onSubmit({ newPhoneCode, emailCode, twoFaCode }: LinkPhoneSchemaType) {
        mutate(
            {
                newPhoneCode: newPhoneCode || '',
                emailCode: emailCode || '',
                trackId: trackID,
                ...(twoFaCode ? { twoFaCode } : {})
            },
            {
                onSuccess: () => {
                    addToast({
                        title: t("security:phoneSuccess.link"),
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

    function onEmailSendCode() {
        return new Promise<void>((resolve, reject) => {
            sendCodeMutation(
                {
                    trackId: trackID,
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

    async function onPhoneSendCode() {
        try {
            const createPhoneResponse = await createPhoneMutation(
                { phone: currentValues.mobile ? '+98' + currentValues.mobile : '' },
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
                    trackId: createPhoneResponse.trackId,
                    type: 'NEW_PHONE'
                },
                {
                    onSuccess: () => {
                        setTrackID(createPhoneResponse.trackId)
                        addToast({
                            title: t("auth:verifyPageMessages.info", { method: t("auth:mobile") }),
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
            console.log('Error sending mobile code:', err)
            throw err
        }
    }

    return (
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className='space-y-8'>

                <MobileInput isDisabled={isCountdownFinish.hasSent && !isCountdownFinish.isFinish}/>
                <SecrectCodeInput name='newPhoneCode' verificationWith={{ method: 'mobile', value: '' }} isEndContent onSubmitHnadler={onPhoneSendCode} onSendCodeHandlerChange={({isFinish, hasSent}) => handleCountdownFinishStatus(isFinish, hasSent as boolean)} isDisabled={!currentValues.mobile} />
                <SecrectCodeInput name='emailCode' verificationWith={{ method: 'email', value: userInfoData?.showEmail || '' }} isEndContent onSubmitHnadler={onEmailSendCode} isDisabled={!trackID} />

                {
                    userInfoData?.twoFaEnabled &&
                    <SecrectCodeInput name='twoFaCode' verificationWith={{ method: '2FA', value: '' }} isPasteBtn isEndContent/>
                }

                <CustomButton type='submit' fullWidth color='primary' isDisabled={isPending} isLoading={isPending}>{t('auth:verify')}</CustomButton>

            </form>
        </FormProvider>
    )
}  
