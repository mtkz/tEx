import { otpCodeSchema } from '@/components/pages/auth/fieldSchemas'
import * as yup from 'yup'

export const verifyChangePasswordSchema = (withEmail:boolean, withPhone:boolean, with2Fa:boolean) => {
    return yup.object({
        emailCode: otpCodeSchema(withEmail),
        phoneCode: otpCodeSchema(withPhone),
        twoFCode: otpCodeSchema(with2Fa)
    })
}

export type VerifyChangePasswordSchemaType = yup.InferType<ReturnType<typeof verifyChangePasswordSchema>>