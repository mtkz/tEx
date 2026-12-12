'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { EmailInput } from '@/components/pages/auth/EmailInput'
import { SecrectCodeInput } from '@/components/pages/auth/SecrectCodeInput'
import { useUserInfoQuery } from '@/components/pages/profile/useUserInfoQuery'
import { addToast } from '@heroui/react'
import React, { useState } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useCreateEmailMutation } from '../hook/useCreateEmailMutation'
import { useSendCodeMutation } from '../hook/useSendCodeMutation'
import { useVerifyMutation } from '../hook/useVerifyMutation'
import { yupResolver } from '@hookform/resolvers/yup'
import { changeEmailSchema, ChangeEmailSchemaType } from '../schema/changeEmailSchema'
import { ROUTES } from '@/utils/routes'
import { useRouter } from 'next/navigation'

export const ChangeEmailFrom = () => {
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
    resolver: yupResolver(changeEmailSchema(userInfoData?.twoFaEnabled || false, userInfoData?.mobileEnabled || false))
  })

  const currentValues = useWatch({ control: methods.control })

  function onSubmitHander({ newEmailCode, phoneCode, twoFaCode, oldEmailCode }: ChangeEmailSchemaType) {
    mutate(
      {
        newEmailCode: newEmailCode || '',
        oldEmailCode: oldEmailCode || '',
        phoneCode: phoneCode || '',
        trackId: trackID,
        ...(twoFaCode ? { twoFaCode } : {})
      },
      {
        onSuccess: () => {
          addToast({
            title: t("security:emailSuccess.change"),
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
            reject(err)
          }
        })
    })
  }

  function onOldEmailSendCode() {
    return new Promise<void>((resolve, reject) => {
      sendCodeMutation(
        {
          trackId: trackID,
          type: 'OLD_EMAIL'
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
      <form onSubmit={methods.handleSubmit(onSubmitHander)} className='space-y-8'>

        <EmailInput isDisabled={isCountdownFinish.hasSent && !isCountdownFinish.isFinish}/>
        <SecrectCodeInput name='newEmailCode' timePrefix='new' verificationWith={{ method: 'email', value: '' }} isEndContent onSubmitHnadler={onEmailSendCode} onSendCodeHandlerChange={({isFinish, hasSent}) => handleCountdownFinishStatus(isFinish, hasSent as boolean)} isDisabled={!currentValues.email} />
        <SecrectCodeInput name='oldEmailCode' timePrefix='previous' verificationWith={{ method: 'email', value: userInfoData?.showEmail || '' }} isEndContent onSubmitHnadler={onOldEmailSendCode} isDisabled={!trackID} />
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
