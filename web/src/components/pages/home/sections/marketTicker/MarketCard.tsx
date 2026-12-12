'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import { useMarketTickersQuery } from '@/queries'
import React, { Fragment } from 'react'
import { MarketBox } from './MarketBox'
import { useTranslation } from 'react-i18next'
import { Icon } from '@iconify/react/dist/iconify.js'
import Link from 'next/link'
import { ROUTES } from '@/utils/routes'
import { Divider } from '@heroui/react'

export const MarketCard = () => {

    const { data: marketTickers } = useMarketTickersQuery()

    const { t } = useTranslation('home')

    return (
        <CustomCard className='flex-1 border-2 border-divider bg-transparent flex-row items-center py-3 px-4 [&>*]:px-4 gap-8 max-smDesktop:gap-4'>
            {
                Object.values(marketTickers?.tickers || {}).slice(0, 3).map((ticker) => (
                    <Fragment key={ticker.market}>
                        <MarketBox currencyIcon={ticker.iconUrl} market={ticker.market} closePrice={Number(ticker.close)} openPrice={Number(ticker.open)} />
                        <Divider orientation='vertical' className='!p-0 border-divider !border-1 border-dashed bg-transparent' />
                    </Fragment>
                ))
            }
            <Link href={ROUTES.market} className='flex items-center gap-4 hover:text-primary transition-all'>
                <div className='flex flex-col gap-1'>
                    <span className='font-medium'>{t('tickerSection.title')}</span>
                    <span className='text-xs text-foreground-400'>{t('tickerSection.subtitle')}</span>
                </div>
                <div className='w-6 h-6 rounded-full flex items-center justify-center bg-content1'>
                    <Icon icon='solar:arrow-right-outline' width={16} className='rtl:rotate-180' />
                </div>
            </Link>
        </CustomCard>
    )
}
