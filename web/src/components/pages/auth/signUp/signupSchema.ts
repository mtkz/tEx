import * as yup from 'yup';
import {
  emailSchema,
  mobileSchema,
  passwordSchema,
  privacySchema,
} from '../fieldSchemas';

export const SignUpSchemaShape = (tab: 'email' | 'mobile') =>
  yup.object({
    email: emailSchema(tab === 'email'),
    mobile: mobileSchema(tab === 'mobile'),
    password: passwordSchema(true),
    privacy: privacySchema,
    referralCode: yup.string().notRequired(),
  });

// export type SignUpSchemaShapeT = yup.InferType<typeof SignUpSchemaShape>;
