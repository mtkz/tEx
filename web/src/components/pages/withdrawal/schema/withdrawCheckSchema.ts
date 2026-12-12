import * as yup from 'yup'
import { emailSchema, mobileSchema } from '../../auth/fieldSchemas'
import { useWithdrawStore } from '../hooks/useWithdrawStore'

interface WithdrawCheckSchemaProps {
  withEmail: boolean
  withMobile: boolean
  withAddress: boolean
  withUid: boolean
  memoRequired: boolean
}

export const withdrawCheckSchema = ({
  withEmail,
  withMobile,
  withAddress,
  withUid,
  memoRequired
}: WithdrawCheckSchemaProps) => {
  const { available, minWithdraw } = useWithdrawStore.getState()

  return yup.object({
    currencySymbol: yup.string().required('withdraw:error.currencyRequired'),
    networkSymbol: withAddress ? yup.string().required('withdraw:error.networkRequired') : yup.string().optional(),
    address: withAddress ? yup.string().required('withdraw:error.addressRequired') : yup.string().optional(),
    mobile: mobileSchema(withMobile),
    email: emailSchema(withEmail),
    uid: withUid ? yup.string().required('withdraw:error.uidRequired') : yup.string().optional(),
    memo: memoRequired ? yup.string().required('withdraw:error.memoRequired') : yup.string().optional(),
    amount: yup.number().transform((value, originalValue) => originalValue === '' ? undefined : value).required('withdraw:error.amountRequired').min(Number(minWithdraw), 'withdraw:error.minWithdraw').max(Number(available), 'withdraw:error.balanceLow'),
    remark: yup.string().optional()
  })
}

export type WithdrawCheckSchemaType = yup.InferType<
  ReturnType<typeof withdrawCheckSchema>
>
