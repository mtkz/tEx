import RecordData from '@/components/elements/RecordData'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { useWithdrawStore } from '../hooks/useWithdrawStore'
import { useFormContext } from 'react-hook-form'
import { WithdrawCheckSchemaType } from '../schema/withdrawCheckSchema'
import { formatWithCommas, truncateToPrecision } from '@/utils'

interface SubmitWrapperProps {
    type: 'Address' | 'Internal',
    children: React.ReactNode,
    currency: string
}

export const SubmitWrapper = ({ type, children, currency }: SubmitWrapperProps) => {

    const { t } = useTranslation('withdraw')

    const { watch } = useFormContext<WithdrawCheckSchemaType>()

    const { fee, precision } = useWithdrawStore()
    const amount = watch('amount')

    return (
        <div className='flex flex-col gap-2 py-4 border-t-1 border-divider'>
            {type === 'Address' &&
                <RecordData
                    label={t('networkFee')}
                    isSlot
                    slot={
                        <div className='flex rtl:flex-row-reverse gap-0.5'>
                            <span>{fee || '- -'}</span>
                            <span>{currency}</span>
                        </div>
                    }
                />
            }
            <RecordData
                label={t('receivedAmount')}
                isSlot
                slot={
                    <div className='flex rtl:flex-row-reverse gap-0.5 text-xl-semibold'>
                        <span>
                            {
                                type === 'Address'
                                    ?
                                    (amount - Number(fee)) >= 0 ? formatWithCommas(truncateToPrecision(amount - Number(fee), precision)) : '- -'
                                    :
                                    amount > 0 ? formatWithCommas(truncateToPrecision(amount, precision)) : '- -'
                            }
                        </span>
                        <span>{currency}</span>
                    </div>
                }
            />
            {children}
        </div>
    )
}
