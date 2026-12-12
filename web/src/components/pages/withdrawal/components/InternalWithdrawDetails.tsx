'use client'
import RecordData from '@/components/elements/RecordData'
import { Divider } from '@heroui/react'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { WithdrawCheckSchemaType } from '../schema/withdrawCheckSchema'
import { UseFormWatch } from 'react-hook-form'

interface InternalWithdrawDetailsProps {
    watch: UseFormWatch<WithdrawCheckSchemaType>
}

export const InternalWithdrawDetails = ({ watch }: InternalWithdrawDetailsProps) => {

    const { t } = useTranslation()

    const uid = watch('uid')
    const email = watch('email')
    const mobile = watch('mobile')
    const currencySymbol = watch('currencySymbol')
    const amount = watch('amount')
    const remark = watch('remark')

    return (
        <div className='flex flex-col gap-2'>
            <div className='flex flex-col gap-3'>
                <div className='flex flex-col gap-1'>
                    <RecordData styles={{ textValue: 'font-medium' }} label={t('withdraw:recipient')} value={uid || email || mobile || '- -'} />
                    <p className='text-xs text-warning'>{t('withdraw:withdrawInternalAlert.no-1')}</p>
                </div>
            </div>
            <Divider />
            <div className='flex flex-col gap-3'>
                <RecordData
                    label={t('spot:amount')}
                    isSlot
                    slot={
                        <div className='flex gap-0.5 flex-row-reverse'>
                            <span className="text-default-foreground font-semibold">{amount}</span>
                            <span className="text-default-foreground font-semibold">{currencySymbol}</span>
                        </div>
                    }
                />
                <RecordData label={t('withdraw:remark')} value={remark || '- -'} />
                <p className='text-xs text-warning'>{t('withdraw:withdrawInternalAlert.no-2')}</p>
            </div>
        </div>
    )
}
