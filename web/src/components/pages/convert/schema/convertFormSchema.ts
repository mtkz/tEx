import * as yup from 'yup'

export const convertFormSchema = yup.object({
    receivedSymbol: yup.string().required(),
    consumeSymbol: yup.string().required(),
    consumeAmount: yup.string().required(),
    receivedAmount: yup.string().required(),
})

export type ConvertFormSchemaT = yup.InferType<typeof convertFormSchema>;
