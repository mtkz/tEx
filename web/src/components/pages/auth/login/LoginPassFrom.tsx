'use client'
import { useForm, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from 'yup';
import { passwordSchema } from "../fieldSchemas";
import { addToast } from "@heroui/react";
import FormTitle from "../FormTitle";
import { useTranslation } from "react-i18next";
import { useLoginMutation } from "./useLoginMutation";
import { PasswordInput } from "../PasswordInput";
import { LoginMethodT, useLoginStore } from "./useLoginStore";
import { anonymizeContactInfo } from "@/utils";
import SSOQRTooltip from "./SSOQRTooltip";
import { AuthFooter } from "../AuthFooter";
import { CustomButton } from "@/components/elements/CustomButton";

const schema = yup.object({
  password: passwordSchema(false),
});

type LoginPassFromDataT = yup.InferType<typeof schema>;

interface LoginPassFromProps {
  trackID: string,
  loginMethod: LoginMethodT
}

export const LoginPassFrom = ({ loginMethod, trackID }: LoginPassFromProps) => {

  const {setStep, setVerificationMethod, setLoginMethod} = useLoginStore()

  const { mutate, isPending } = useLoginMutation();

  const { t } = useTranslation('auth')

  const methods = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const onSubmit = (data: LoginPassFromDataT) => {
    const payload = {
      trackId: trackID,
      password: data.password
    }
    mutate(payload, {
      onSuccess: (response) => {
        if(response.enabled2fa) setLoginMethod({method: '2FA', value: ''})
        setVerificationMethod({enabled2fa: response.enabled2fa, showEmail: response.showEmail, showMobile: response.showMobile})
        setStep(3)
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
      <FormTitle title={`auth:${loginMethod.method === 'PHONE' ? 'mobileVerification' : 'emailVerification'}`} endContent={<SSOQRTooltip/>}/>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-6">
          {
            loginMethod?.method
            &&
            <div className="flex items-center justify-between">
              <div className="flex gap-1">
                <span className="capitalize rtl:order-2">{t(loginMethod.method.toLowerCase())}</span>
                <span className="rtl:order-3 direction-ltr">{anonymizeContactInfo(loginMethod.method === 'PHONE' ? `+98 ${loginMethod.value}` : loginMethod.value)}</span>
                <span className="rtl:order-1">{t('veriCode')}</span>
              </div>
              <button tabIndex={2} type="button" className="text-primary" onClick={() => setStep(1)}>{t('common:edit')}</button>
            </div>
          }
          <PasswordInput variant="none"/>
          <CustomButton tabIndex={1} color='primary' type="submit" isLoading={isPending}>{t('login')}</CustomButton>
        </form>
      </FormProvider>
      <AuthFooter route='RESET'/>
    </>
  );
};
