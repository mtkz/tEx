'use client'
import React from 'react'
import { AddressInput } from './AddressInput'
import { SelectNetworkModal } from '../../deposit/component/SelectNetworkModal'
import { useTranslation } from 'react-i18next'
import { useWithdrawStore } from '../hooks/useWithdrawStore'
import { useSearchParams } from 'next/navigation'
import RecordData from '@/components/elements/RecordData'

export const WithdrawAddressTab = () => {

    const { t } = useTranslation('withdraw')

    const searchParams = useSearchParams()

    const { fee, minWithdraw, total } = useWithdrawStore()

    const details = [
        {
            key: 0,
            title: t('accountEquity', { symbol: searchParams.get('currency') }),
            value: total
        },
        {
            key: 1,
            title: t('minWithdrawalAmount'),
            value: minWithdraw
        },
        {
            key: 3,
            title: t('withdrawalFee'),
            value: fee
        }
    ]

    return (
        <div className='flex flex-col gap-4'>
            <AddressInput />
            <div className='flex flex-col gap-2'>
                <span className="text-sm">{t('transferNetwork')}</span>
                <SelectNetworkModal />
            </div>
            <ul className='grid grid-cols-4 gap-x-12 gap-y-4'>
                {
                    details.map((item) => (
                        <li key={item.key} className='col-span-2'>
                            <RecordData
                                orientation='col'
                                label={item.title}
                                isSlot
                                slot={
                                    <div className='flex gap-0.5 rtl:flex-row-reverse'>
                                        <span>{item.value || '- -'}</span>
                                        <span>{searchParams.get('currency')}</span>
                                    </div>
                                }
                            />
                        </li>
                    ))
                }
            </ul>
        </div>
    )
}
