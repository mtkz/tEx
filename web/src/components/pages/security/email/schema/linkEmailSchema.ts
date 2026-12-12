import { emailSchema, otpCodeSchema } from '@/components/pages/auth/fieldSchemas';
import * as yup from 'yup';

export const linkEmailSchema = (with2FA: boolean) => {
  return yup.object({
    email: emailSchema(true),
    newEmailCode: otpCodeSchema(true),
    phoneCode: otpCodeSchema(true),
    twoFaCode: otpCodeSchema(with2FA)
  });
}

export type LinkEmailSchemaType = yup.InferType<ReturnType <typeof linkEmailSchema>>;