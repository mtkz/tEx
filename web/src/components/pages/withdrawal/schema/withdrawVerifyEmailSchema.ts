import * as yup from 'yup'
import { otpCodeSchema } from '@/components/pages/auth/fieldSchemas'

export const withdrawVerifyEmailSchema = yup.object({
    emailCode: otpCodeSchema(), // always required for email form
    twoFaCode: otpCodeSchema(),
  })

export type WithdrawVerifyEmailSchemaType = yup.InferType<typeof withdrawVerifyEmailSchema>