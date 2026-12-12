'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import React, { useState } from 'react'
import { Icon } from '@iconify/react';
import ArrowDownIcon from '@iconify-icons/solar/alt-arrow-down-outline'
import { ResponseT as DepositResponseT } from '../hooks/useDepositAddressMutation';
import RecordData from '@/components/elements/RecordData';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface DetailWrapperProps {
    data: DepositResponseT
}

export const DetailWrapper = ({ data }: DetailWrapperProps) => {

    const [isExpanded, setIsExpanded] = useState(false)

    const {t} = useTranslation('deposit')

    const detialList = [
        // {
        //     key: 1,
        //     label: 'Deposit address security verification',
        //     value: <CustomButton size='fitIcon' variant='light' color='primary' endContent={<Icon icon={ArrowRightIcon} width={16} />}>Verify now</CustomButton>
        // },
        {
            key: 2,
            label: t('minimumDepositAmount'),
            value: (
                <div className='flex gap-1 direction-ltr'>
                    <span>{data.currency.minimumDeposit}</span>
                    <span>{data.currency.symbol}</span>
                </div>
            )
        },
        {
            key: 3,
            label: t('depositAccount'),
            value: t('common:account', {type: t('common:spot')})
        },
        {
            key: 4,
            label: t('creditedSuccessfully'),
            value: (
                <div className='flex gap-1'>
                    <span>{data.currency.depositCrediting}</span>
                    <span>{t('networkConfirmations')}</span>
                </div>
            )
        },
    ]

    return (
        <div className={cn('relative flex flex-col gap-4 h-24 overflow-hidden transition-all', isExpanded && 'h-auto overflow-visible')}>
            {
                detialList.map((item) => (
                    <RecordData key={item.key} label={item.label} value={typeof item.value === 'string' ? item.value : ''} isSlot={React.isValidElement(item.value)} slot={item.value} />
                ))
            }
            <CustomButton
                onPress={() => setIsExpanded(!isExpanded)}
                size='md'
                variant='solid'
                endContent={<Icon icon={ArrowDownIcon} width={16} className={cn('transition-all duration-500', isExpanded && 'rotate-180')} />}
                className={cn('absolute bottom-0 w-full bg-background', isExpanded && '-bottom-12')}
            >
                {t('dashboard:details')}
            </CustomButton>
        </div>
    )
}
