import { confirmPasswordSchema, passwordSchema } from '@/components/pages/auth/fieldSchemas'
import * as yup from 'yup'

export const passwordCheckSchema = yup.object({
    oldPassword: passwordSchema(false),
    newPassword: passwordSchema(true),
    confirmNewPassword: confirmPasswordSchema('newPassword')
})

export type PasswordCheckSchemaType = yup.InferType<typeof passwordCheckSchema>