'use client'
import { ModifiedTickerObj } from '@/components/pages/markets/hooks/useFilterMarkets';
import { useMarketTickersMsg } from '@/components/pages/spot/marketTicker/useMarketTickersMsg';
import { useMarketTickersQuery } from '@/queries';
import React, { useEffect, useMemo, useState } from 'react'
import LiveCoinPriceTable from './components/LiveCoinPriceTable';
import { useTranslation } from 'react-i18next';
import { CustomButton } from '@/components/elements/CustomButton';
import Link from 'next/link';
import { ROUTES } from '@/utils/routes';
import { Icon } from '@iconify/react/dist/iconify.js';
import { CustomCard } from '@/components/elements/CustomCard';
import useGetTickerChartsQuery from '@/queries/public/useGetTickerChartsQuery';

export const LIVE_COIN_COUNT = 6

export const LiveCoinPriceSection = () => {

    const [fetchChart, setFetchChart] = useState(false)

    const { t } = useTranslation('home')

    const data = useMarketTickersMsg();
    const { data: staticData } = useMarketTickersQuery();
    const { tickers } = staticData || {};

    const marketTickers = useMemo(() => {
        return Object.keys({...tickers}).slice(0 , LIVE_COIN_COUNT)
    }, [staticData])

    const staticTickersMarkets = useMemo(() => {
        return marketTickers.join(',')
    }, [marketTickers])

    const { data: chartTickerData } = useGetTickerChartsQuery({ markets: staticTickersMarkets, options:{ enabled: fetchChart} })

    const newData = useMemo(() => {
        const temp: ModifiedTickerObj = { ...tickers };
        if (data && chartTickerData?.charts) {
            Object.entries(data).forEach(([key, row]) => {
                if (temp[key]) {
                    const change =
                        row.openPrice !== 0
                            ? ((row.closePrice - row.openPrice) / row.openPrice) * 100
                            : 0;
                    temp[key] = {
                        ...temp[key],
                        change,
                        close: row.closePrice.toString(),
                        high: row.high.toString(),
                        low: row.low.toString(),
                        market: row.market,
                        open: row.openPrice.toString(),
                        quoteVolume: row.quoteAmount.toString(),
                        volume: row.volume.toString(),
                        chart: chartTickerData.charts[key] 
                    };
                }
            });
        }

        return temp;
    }, [tickers, data, chartTickerData?.charts]);

    useEffect(() => {
        setFetchChart(staticTickersMarkets.length > 0)
    }, [staticTickersMarkets])

    return (
        <section className='py-12 flex flex-col gap-6'>
            <div className='flex items-center justify-between gap-12'>
                <h2 className='text-4xl-semibold'>{t('livePriceSection.title')}</h2>
                <CustomButton as={Link} href={ROUTES.market} variant='light' endContent={<Icon icon='solar:alt-arrow-right-outline' className='rtl:rotate-180' />}>
                    {t('livePriceSection.cta')}
                </CustomButton>
            </div>
            <CustomCard className='bg-transparent border-1 border-divider p-6'>
                <LiveCoinPriceTable data={newData} />
            </CustomCard>
        </section>
    )
}
