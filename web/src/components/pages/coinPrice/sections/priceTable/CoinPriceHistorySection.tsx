'use client'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { TableCoinPriceHistory } from './TableCoinPriceHistory'
import { useCoinPriceStore } from '../../store/useCoinPriceStore'

export const CoinPriceHistorySection = () => {

    const { Open30, Open365, Open7, Open90, close, open, baseSymbol, market } = useCoinPriceStore()

    const { t } = useTranslation('coin-price')

    return (
        <section className='py-12 space-y-6'>
            <h2 className='text-xl-semibold'>{t('coinPriceHistorySection.title', { coinSymbol: baseSymbol })}</h2>
            <TableCoinPriceHistory coinPriceHistoryData={{ Open30, Open365, Open7, Open90, close, open, market }} />
        </section>
    )
}
