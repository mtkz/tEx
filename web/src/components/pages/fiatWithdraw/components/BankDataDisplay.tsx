'use client'
import { cn } from '@/lib/utils'
import { formatBankValue } from '@/utils/formatBankValue'
import Image from 'next/image'
import React from 'react'
import { useTranslation } from 'react-i18next'


type BankNameT = {
    faName: string,
    enName: string
}

type ClassNamesT = {
    base?: string,
    icon?: string,
    label?: string
}

interface BankDataDisplayProps {
    iBank?: string,
    cardNumber?: string,
    bankName: BankNameT,
    bankIcon: string,
    orientation?: 'col' | 'row',
    classNames?: ClassNamesT
}

export const BankDataDisplay: React.FC<BankDataDisplayProps> = ({ bankName, cardNumber, iBank, bankIcon, orientation = 'row', classNames }) => {

    const { i18n } = useTranslation()
    const locale = i18n.language

    function renderValue() {
        if (cardNumber) {
            return formatBankValue(cardNumber, 'card')
        }
        if (iBank) {
            return formatBankValue(iBank, 'shaba')
        }
        return locale === 'fa' ? bankName.faName : bankName.enName
    }

    return (
        <div className={cn('flex gap-2 items-center', orientation === 'col' && 'flex-col', classNames?.base)}>
            <Image src={bankIcon} alt={bankName.enName} width={32} height={32} className={cn('shrink-0', classNames?.icon)} />
            <span className={cn('text-sm-medium direction-ltr', classNames?.label)}>{renderValue() ?? '- -'}</span>
        </div>
    )
}
