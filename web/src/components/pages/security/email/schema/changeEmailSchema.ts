import { emailSchema, otpCodeSchema } from '@/components/pages/auth/fieldSchemas';
import * as yup from 'yup';

export const changeEmailSchema = (with2FA: boolean, withPhone: boolean) => {
  return yup.object({
    email: emailSchema(true),
    newEmailCode: otpCodeSchema(true),
    oldEmailCode: otpCodeSchema(true),
    phoneCode: otpCodeSchema(withPhone),
    twoFaCode: otpCodeSchema(with2FA)
  });
}

export type ChangeEmailSchemaType = yup.InferType<ReturnType <typeof changeEmailSchema>>;