'use client'
import RecordData from '@/components/elements/RecordData'
import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useFormContext } from 'react-hook-form'
import { useFiatWithdrawStore } from '../hooks/useWithdrawStore'
import { formatWithCommas, truncateToPrecision } from '@/utils'

interface SubmitWrapperProps {
    children: React.ReactNode,
}

export const SubmitWrapper: React.FC<SubmitWrapperProps> = ({ children }) => {

    const { t } = useTranslation('withdraw')

    const { watch } = useFormContext()

    const {currencySymbol, fee, setTotal, total, precision} = useFiatWithdrawStore()
    const amount = watch('amount')

    useEffect(() => {
        const result = amount ? amount - Number(fee) : 0
        setTotal(`${result <= 0 ? '' : result}`)
    }, [fee, amount])

    return (
        <div className='flex flex-col gap-2 py-4 border-t-1 border-divider'>
            <RecordData
                label={t('dashboard:transferFee')}
                isSlot
                slot={
                    <div className='flex rtl:flex-row-reverse gap-0.5'>
                        <span>{fee || '- -'}</span>
                        <span>{t(`${currencySymbol}`)}</span>
                    </div>
                }
            />
            <RecordData
                label={t('receivedAmount')}
                isSlot
                slot={
                    <div className='flex rtl:flex-row-reverse gap-0.5 text-xl-semibold'>
                        <span>{Number(total) > 0 ? formatWithCommas(truncateToPrecision(Number(total), precision)) : '- -'}</span>
                        <span>{t(`${currencySymbol}`)}</span>
                    </div>
                }
            />
            {children}
        </div>
    )
}
