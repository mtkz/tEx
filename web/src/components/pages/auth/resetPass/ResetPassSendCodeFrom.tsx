'use client'
import { useForm, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from 'yup';
import { otpCodeSchema } from "../fieldSchemas";
import { addToast } from "@heroui/react";
import FormTitle from "../FormTitle";
import { useTranslation } from "react-i18next";
import { ResetPassMethodT, useResetPassStore } from "./useResetPassStore";
import { useResetPassMutation } from "./useResetPassMutation";
import { SecrectCodeInput } from "../SecrectCodeInput";
import { CustomButton } from "@/components/elements/CustomButton";

const schema = yup.object({
  code: otpCodeSchema(true),
});

type ResetPassVerifyFromDataT = yup.InferType<typeof schema>;

interface ResetPassSendCodeFromProps {
  trackID: string,
  resetPassMethod: ResetPassMethodT
}

export const ResetPassSendCodeFrom = ({ resetPassMethod, trackID }: ResetPassSendCodeFromProps) => {

  const setStep = useResetPassStore(state => state.setStep)
  const verifyMethod = useResetPassStore(state => state.verificationMethod)
  const { method, value } = useResetPassStore(state => state.resetPassMethod)

  const { mutate: SendCodeMutate } = useResetPassMutation();
  const { mutate: VerifyMutate, isPending } = useResetPassMutation();

  const { t } = useTranslation('auth')

  const methods = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const sendCodeHander = () => {
    return new Promise<void>((resolve, reject) => {
      const payload = {
        trackId: trackID,
      }
      SendCodeMutate(payload, {
        onSuccess: () => {
          addToast({
            title: t(`verifyPageMessages.info`, { method: t(method.toLowerCase()) }),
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

  const onSubmit = (data: ResetPassVerifyFromDataT) => {
    const payload = {
      trackId: trackID,
      code: data.code,
      ...(verifyMethod.enable2f ? { twoFaCode: data.code ?? undefined } : {}),
    }
    VerifyMutate(payload, {
      onSuccess: () => {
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
      <FormTitle title={`auth:${resetPassMethod.method === 'PHONE' ? 'mobileVerification' : 'emailVerification'}`} />
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <SecrectCodeInput onSubmitHnadler={sendCodeHander} isEndContent name="code" verificationWith={{ method, value }} isPasteBtn/>
          {verifyMethod.enable2f && <SecrectCodeInput name="twoFaCode" verificationWith={{ method: '2FA', value: '' }} isPasteBtn isEndContent/>}
          <CustomButton color='primary' type="submit" isLoading={isPending}>{t('verify')}</CustomButton>
        </form>
      </FormProvider>
    </>
  );
};
