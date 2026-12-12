import * as yup from 'yup';

export const userFormSchema = yup.object({
  username: yup.string(),
  gender: yup.string(),
  birthday: yup.string(),
  bio: yup.string().max(1000, 'Bio must be at most 1000 characters')
});

export type UserFormSchemaType = yup.InferType<typeof userFormSchema>;