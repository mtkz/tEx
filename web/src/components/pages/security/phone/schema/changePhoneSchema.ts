import { mobileSchema, otpCodeSchema } from '@/components/pages/auth/fieldSchemas'
import * as yup from 'yup'

export const changePhoneSchema = (with2FA: boolean, withEmail: boolean) => {
    return yup.object({
        mobile: mobileSchema(true),
        newPhoneCode: otpCodeSchema(true),
        oldPhoneCode: otpCodeSchema(true),
        emailCode: otpCodeSchema(withEmail),
        twoFaCode: otpCodeSchema(with2FA)
    })
}

export type ChangePhoneSchemaType = yup.InferType<ReturnType<typeof changePhoneSchema>>