import { mobileSchema, otpCodeSchema } from '@/components/pages/auth/fieldSchemas'
import * as yup from 'yup'

export const linkPhoneSchema = (with2FA: boolean) => {
    return yup.object({
        mobile: mobileSchema(true),
        newPhoneCode: otpCodeSchema(true),
        emailCode: otpCodeSchema(true),
        twoFaCode: otpCodeSchema(with2FA)
    })
}

export type LinkPhoneSchemaType = yup.InferType<ReturnType<typeof linkPhoneSchema>>