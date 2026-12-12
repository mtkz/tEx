import * as yup from 'yup'

export const depositFormSechma = yup.object({
    currencySymbol: yup.string().required('currency is required'),
    networkSymbol: yup.string().required('Network is required')
})

export type DepositFormSechma = yup.InferType<typeof depositFormSechma>
