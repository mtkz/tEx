'use client'
import { useForm, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from 'yup';
import { confirmPasswordSchema, passwordSchema } from "../fieldSchemas";
import { addToast } from "@heroui/react";
import FormTitle from "../FormTitle";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/utils/routes";
import { useResetPassStore } from "./useResetPassStore";
import { useResetPassMutation } from "./useResetPassMutation";
import { PasswordInput } from "../PasswordInput";
import { CustomButton } from "@/components/elements/CustomButton";

const schema = yup.object({
  newPass: passwordSchema(true),
  confirmNewPass: confirmPasswordSchema('newPass'),
});

type ResetPassVerificationFromDataT = yup.InferType<typeof schema>;

export const ResetPassVerificationFrom = () => {

  const trackID = useResetPassStore(state => state.trackID)
  const resetStore = useResetPassStore(state => state.reset)

  const { mutate, isPending } = useResetPassMutation();

  const router = useRouter()

  const { t } = useTranslation('auth')

  const methods = useForm({
    resolver: yupResolver(schema),
    mode: "onSubmit",
  });

  const onSubmit = (data: ResetPassVerificationFromDataT) => {
    const payload = {
      trackId: trackID,
      newPass: data.newPass
    }
    mutate(payload, {
      onSuccess: () => {
        addToast({
          title: t(`verifyPageMessages.success.login`),
          color: "success",
        });
        setTimeout(() => {
          resetStore()
          router.push(ROUTES.login)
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
      <FormTitle title="auth:resetPass"/>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <PasswordInput name='newPass' label="newPass"/>
          <PasswordInput name='confirmNewPass' label="confirmNewPass" variant="confirm"/>
          <CustomButton color='primary' type="submit" isLoading={isPending}>{t('verify')}</CustomButton>
        </form>
      </FormProvider>
    </>
  );
};
