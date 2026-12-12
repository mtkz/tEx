'use client'
import { useForm, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from 'yup';
import { SecretCodeOTP } from "../SecretCodeOTP";
import { otpCodeSchema } from "../fieldSchemas";
import { addToast } from "@heroui/react";
import { SignUpMethodT } from "./SignUpForm";
import FormTitle from "../FormTitle";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../authStore";
import { useEffect } from "react";
import { useSignUpMutation } from "./useSignUpMutation";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/utils/routes";
import { ResendBtn } from "../ResendBtn";
import { CustomButton } from "@/components/elements/CustomButton";

const schema = yup.object({
  code: otpCodeSchema(true),
});

type SignUpVerificationFromDataT = yup.InferType<typeof schema>;

interface SignUpVerificationFromProps {
  trackID: string,
  SignUpMethod: SignUpMethodT
}

export const SignUpVerificationFrom = ({ SignUpMethod, trackID }: SignUpVerificationFromProps) => {

  const { mutate, isPending } = useSignUpMutation();

  const router = useRouter()

  const { t } = useTranslation('auth')
  const setToken = useAuthStore(state => state.setToken)

  const methods = useForm({
    resolver: yupResolver(schema),
    mode: "onBlur",
  });

  const sendCodeHander = () => {
    return new Promise<void>((resolve, reject) => {
      const payload = {
        trackId: trackID,
      }
      mutate(payload, {
        onSuccess: () => {
          addToast({
            title: t(`verifyPageMessages.info`, { method: t(SignUpMethod.method.toLowerCase()) }),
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
        }
      })
    })
  };

  useEffect(() => {
    sendCodeHander()
  }, [])

  const onSubmit = (data: SignUpVerificationFromDataT) => {
    const payload = {
      trackId: trackID,
      code: data.code
    }
    mutate(payload, {
      onSuccess: (response) => {
        setToken(response)
        addToast({
          title: t(`verifyPageMessages.success.signUp`),
          color: "success",
        });
        setTimeout(() => {
          router.push(ROUTES.spotTrade('BTC_USDT'))
        }, 1500)
      },
      onError: (error) => {
        addToast({
          title: error.message,
          color: "danger",
        });
      }
    })
  };

  return (
    <>
      <FormTitle title={`auth:${SignUpMethod.method === 'mobile' ? 'mobileVerification' : 'emailVerification'}`} />
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <SecretCodeOTP name="code" verificationWith={SignUpMethod} />
          <CustomButton color='primary' type="submit" isLoading={isPending}>{t('verify')}</CustomButton>
          <ResendBtn sendHandler={sendCodeHander} />
        </form>
      </FormProvider>
    </>
  );
};
