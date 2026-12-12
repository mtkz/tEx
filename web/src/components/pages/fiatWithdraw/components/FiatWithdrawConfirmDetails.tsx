'use client'
import RecordData from '@/components/elements/RecordData'
import { formatBankValue } from '@/utils/formatBankValue'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { useFiatWithdrawStore } from '../hooks/useWithdrawStore'
import { BankDataDisplay } from './BankDataDisplay'
import { Divider } from '@heroui/react'

export const FiatWithdrawConfirmDetails = () => {

    const { t } = useTranslation('dashboard')

    const { cardInfo: { bank, bankIcon, iban }, username: { firstName, lastName }, fee, currencySymbol } = useFiatWithdrawStore()

    return (
        <div className='space-y-4'>
            <RecordData label={t('shebaNo')} value={formatBankValue(iban, 'shaba')}/>
            <Divider/>
            <RecordData label={t('common:bank')} isSlot slot={<BankDataDisplay bankIcon={bankIcon} bankName={{ enName: bank.enName, faName: bank.faName }} />} />
            <Divider/>
            <RecordData label={t('accountHolder')} value={`${firstName} ${lastName}`} />
            <Divider/>
            <RecordData
                label={t('transferFee')} 
                isSlot 
                slot={
                    <div className='flex gap-1 rtl:flex-row-reverse'>
                        <span>{fee}</span>
                        <span>{t(`common:${currencySymbol}`)}</span>
                    </div>
                } 
            />
        </div>
    )
}
