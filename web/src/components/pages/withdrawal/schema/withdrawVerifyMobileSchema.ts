import * as yup from 'yup'
import { otpCodeSchema } from '@/components/pages/auth/fieldSchemas'

export const withdrawVerifyMobileSchema = yup.object({
    phoneCode: otpCodeSchema(), // always required for mobile form
    twoFaCode: otpCodeSchema(),
  })

export type WithdrawVerifyMobileSchemaType = yup.InferType<typeof withdrawVerifyMobileSchema>