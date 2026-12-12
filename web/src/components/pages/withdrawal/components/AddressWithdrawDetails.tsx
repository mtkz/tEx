'use client'
import CurrencyDisplay from '@/components/elements/CurrencyDisplay'
import RecordData from '@/components/elements/RecordData'
import { Divider } from '@heroui/react'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { useWithdrawStore } from '../hooks/useWithdrawStore'
import { UseFormWatch } from 'react-hook-form'
import { WithdrawCheckSchemaType } from '../schema/withdrawCheckSchema'

interface AddressWithdrawDetailsProps {
  watch: UseFormWatch<WithdrawCheckSchemaType>
}

export const AddressWithdrawDetails = ({watch}:AddressWithdrawDetailsProps) => {

    const { t } = useTranslation()

    const { fee } = useWithdrawStore()
    const address = watch('address')
    const networkSymbol = watch('networkSymbol')
    const currencySymbol = watch('currencySymbol')
    const amount = watch('amount')
    const remark = watch('remark')

    return (
        <div className='flex flex-col gap-2'>
            <div className='flex flex-col gap-3'>
                <div className='flex flex-col gap-1'>
                    <RecordData styles={{ textValue: 'font-medium' }} label={t('table:address')} value={address} />
                    <p className='text-xs text-warning'>{t('withdraw:withdrawAddressAlert.no-1')}</p>
                </div>
                <RecordData
                    label={t('spot:network')}
                    isSlot
                    slot={
                        <CurrencyDisplay
                            isSymbolIcon={false}
                            symbol={networkSymbol as string}
                        />
                    }
                />
            </div>
            <Divider />
            <div className='flex flex-col gap-3'>
                <RecordData label={t('common:currency')} value={currencySymbol} />
                <RecordData label={t('spot:amount')} value={amount} />
                <RecordData label={t('withdraw:withdrawalFee')} value={fee} />
                <RecordData label={t('withdraw:remark')} value={remark || '- -'} />
                <p className='text-xs text-warning'>{t('withdraw:withdrawAddressAlert.no-2')}</p>
            </div>
        </div>
    )
}
