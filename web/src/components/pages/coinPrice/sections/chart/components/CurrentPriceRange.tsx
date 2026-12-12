"use client"
import { AmountPair } from '@/components/elements/AmountPair'
import { useCoinPriceStore } from '@/components/pages/coinPrice/store/useCoinPriceStore'
import coinPriceRangeRatio from '@/utils/coinPriceRangeRatio'
import { Progress } from '@heroui/react'
import React, { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'

export default function CurrentPriceRange() {

    const { close, high, low, defaultQoute } = useCoinPriceStore()

    const { t } = useTranslation('spot')

    const progressValue = useMemo(() => {
        return coinPriceRangeRatio({
            currentPrice: Number(close),
            highPrice: Number(high),
            lowPrice: Number(low)
        });
    }, [close, high, low]);

    useEffect(() => {console.log('progressValue', progressValue)}, [progressValue])

    return (
        <div className='flex flex-col gap-2 w-[400px]'>
            <div className='flex justify-between items-center text-sm text-foreground-400 rtl:flex-row-reverse'>
                <span>{t('24hLow')}</span>
                <span>{t('24hHigh')}</span>
            </div>
            <Progress color='primary' size='md' classNames={{ track: '!h-2 rtl:rotate-0' }} value={progressValue} />
            <div className='flex justify-between items-center text-sm rtl:flex-row-reverse'>
                <AmountPair amountPair={{ amount: low, currencySymbol: defaultQoute }} />
                <AmountPair amountPair={{ amount: high, currencySymbol: defaultQoute }} />
            </div>
        </div>
    )
}
