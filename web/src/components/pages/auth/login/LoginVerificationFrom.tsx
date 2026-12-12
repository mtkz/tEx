'use client'
import { useForm, FormProvider } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from 'yup'
import { SecretCodeOTP } from "../SecretCodeOTP"
import { otpCodeSchema } from "../fieldSchemas"
import { addToast } from "@heroui/react"
import FormTitle from "../FormTitle"
import { useTranslation } from "react-i18next"
import { useAuthStore } from "../authStore"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { ROUTES } from "@/utils/routes"
import { useLoginMutation } from "./useLoginMutation"
import { useLoginStore } from "./useLoginStore"
import { SelectVerifyLoginMethodModal } from "./SelectVerifyLoginMethodModal"
import Image from "next/image"
import { googleAuthenticateIcon } from "public/assets/images"
import { ResendBtn } from "../ResendBtn"
import { CustomButton } from "@/components/elements/CustomButton"

const schema = yup.object({
  code: otpCodeSchema(true),
})

type LoginVerificationFromDataT = yup.InferType<typeof schema>

export const LoginVerificationFrom = () => {

  const trackID = useLoginStore(state => state.trackID)
  const { method, value } = useLoginStore(state => state.loginMethod)
  const { enabled2fa, showEmail, showMobile } = useLoginStore(state => state.verificationMethod)
  const resetLoginStore = useLoginStore(state => state.reset)

  const methodCount = [enabled2fa, showEmail, showMobile].filter(Boolean).length

  const { mutate: verificationMutate, isPending } = useLoginMutation()
  const { mutate: sendCodeMutate } = useLoginMutation()

  const router = useRouter()

  const { t } = useTranslation('auth')
  const setToken = useAuthStore(state => state.setToken)

  const methods = useForm({
    resolver: yupResolver(schema),
    mode: "onBlur",
  })

  const sendCodeHandler = () => {
    return new Promise<void>((resolve, reject) => {
      const payload = {
        trackId: trackID,
        type: method
      }
      sendCodeMutate(payload, {
        onSuccess: () => {
          addToast({
            title: t(`verifyPageMessages.info`, { method: t(method.toLowerCase()) }),
            color: "foreground",
          })
          resolve()
        },
        onError: (error) => {
          addToast({
            title: error.message,
            color: "danger",
          })
          reject(error)
        }
      })
    })
  }

  useEffect(() => {
    if (method !== '2FA') {
      sendCodeHandler()
    }
  }, [method])

  const onSubmit = (data: LoginVerificationFromDataT) => {
    const payload = {
      trackId: trackID,
      ...((method === 'EMAIL' || method === 'PHONE') ? { code: data.code ?? undefined } : {}),
      ...(method === '2FA' ? { twoFaCode: data.code ?? undefined } : {}),
    }
    verificationMutate(payload, {
      onSuccess: (response) => {
        setToken(response)
        addToast({
          title: t(`verifyPageMessages.success.login`),
          color: "success",
        })
        router.push(ROUTES.spotTrade('BTC_USDT'))
      },
      onError: (error) => {
        addToast({
          title: error.message,
          color: "danger",
        })
      }
    })
  }

  useEffect(() => {
    return () => resetLoginStore()
  }, [])

  return (
    <>
      <FormTitle icon={method === '2FA' && <Image src={googleAuthenticateIcon} alt="Google Authenticate icon" width={32} height={32} />} title={`auth:${method === '2FA' ? 'googleAuthenticate' : method === 'PHONE' ? 'mobileVerification' : 'emailVerification'}`} />
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <SecretCodeOTP name="code" verificationWith={{ method, value }} />
          <CustomButton color='primary' type="submit" isLoading={isPending}>{t('verify')}</CustomButton>
          {methodCount !== 1 && <SelectVerifyLoginMethodModal />}
          {
            method !== '2FA' && <ResendBtn sendHandler={sendCodeHandler} />
          }
        </form>
      </FormProvider>
    </>
  )
}
