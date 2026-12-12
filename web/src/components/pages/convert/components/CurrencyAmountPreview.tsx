import Image from 'next/image'
import React from 'react'
import { ConvertSideT } from './SelectCurrencyModal'
import { useTranslation } from 'react-i18next'

interface CurrencyAmountPreviewProps {
    symbol: string,
    iconUrl: string,
    side: ConvertSideT,
    amount: string | number
}

export const CurrencyAmountPreview = ({symbol, iconUrl, side, amount}:CurrencyAmountPreviewProps) => {

    const {t} = useTranslation('convert')

  return (
    <div className='flex flex-col gap-2 items-center'>
        <Image alt={symbol} src={iconUrl} width={64} height={64} quality={100} className='rounded-full'/>
        <span className='text-foreground-400'>{side === 'FROM' ? t('from') : t('to')}</span>
        <div className='text-xl-medium flex gap-1 rtl:flex-row-reverse'>
            <span>{amount}</span>
            <span>{symbol}</span>
        </div>
    </div>
  )
}
