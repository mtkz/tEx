import * as yup from 'yup'

export const identityVerificationSchema = yup.object({
  mobile: yup.string().required(),
  nationalId: yup.string().required('user:nationalIdRequiredError').length(10, 'user:nationalIdLengthError'),
  birthday: yup.string().required('user:birthdayRequiredError'),
})

export type IdentityVerificationSchemaT = yup.InferType<typeof identityVerificationSchema>