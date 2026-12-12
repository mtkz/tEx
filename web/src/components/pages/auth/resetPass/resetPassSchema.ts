import * as yup from 'yup';
import {
  emailSchema,
  mobileSchema,
} from '../fieldSchemas';

export const resetPassSchema = (tab: 'EMAIL' | 'PHONE') =>
  yup.object({
    email: emailSchema(tab === 'EMAIL'),
    mobile: mobileSchema(tab === 'PHONE'),
  });