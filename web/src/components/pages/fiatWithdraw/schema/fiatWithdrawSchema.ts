import * as yup from 'yup'
import { useFiatWithdrawStore } from '../hooks/useWithdrawStore'

export const fiatWithdrawSchema = () => {
    const {minWithdraw, available} = useFiatWithdrawStore.getState()
    return yup.object({
        to: yup.string().required('dashboard:shebaSelectRequired'),
        amount: yup.number().transform((value, originalValue) => originalValue === '' ? undefined : value).required('withdraw:error.amountRequired').min(Number(minWithdraw), 'withdraw:error.minWithdraw').max(Number(available), 'withdraw:error.balanceLow'),
    })
}

export type FiatWithdrawSchemaT = yup.InferType<ReturnType<typeof fiatWithdrawSchema>>