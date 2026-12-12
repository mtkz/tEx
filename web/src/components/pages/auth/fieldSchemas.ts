import * as yup from 'yup';

export const emailSchema = (isRequired = true) => {
  const schema = yup
    .string()
    .transform((value, originalValue) => (originalValue === '' ? undefined : value))
    .email(`emailErrors.invalid`);

  return isRequired
    ? schema.required(`emailErrors.required`)
    : schema.notRequired().nullable();
};

export const passwordSchema = (isRules: boolean) => {
  let schema = yup.string().required('passwordErrors.required');

  if (isRules) {
    schema = schema
      .min(8, 'passwordErrors.min')
      .max(20, 'passwordErrors.max')
      .matches(/[a-z]/, 'passwordErrors.lowercase')
      .matches(/[A-Z]/, 'passwordErrors.uppercase')
      .matches(/\d/, 'passwordErrors.number');
  }

  return schema;
}

export const confirmPasswordSchema = (name?: string) => {
  return yup
    .string()
    .oneOf([yup.ref(name || 'password')], 'confirmPasswordErrors.match')
    .required('confirmPasswordErrors.required');
}

export const mobileSchema = (isRequired = true) => {
  const schema = yup
    .string()
    .transform((value, originalValue) => (originalValue === '' ? undefined : value))
    .matches(/^[1-9]\d{9}$/, `mobileErrors.invalid`);

  return isRequired
    ? schema.required(`mobileErrors.required`)
    : schema.notRequired().nullable();
};

export const privacySchema = yup
  .boolean()
  .oneOf([true], `privacyError`)
  .required();

// ✅ New schema for 6-digit OTP
export const otpCodeSchema = (isRequired = true) => {
  const schema = yup
    .string()
    .matches(/^\d{6}$/, `secretOTPCodeErrors.length`)
    

  return isRequired
    ? schema.required(`secretOTPCodeErrors.required`)
    : schema.notRequired().nullable()
} 
