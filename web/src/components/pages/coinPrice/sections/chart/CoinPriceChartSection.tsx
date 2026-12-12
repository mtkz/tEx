'use client'
import React, { Suspense, useEffect, useState } from 'react'
import { useTvChartTheme } from '@/components/fragments/tvChart/tvChartTheme'
import CurrentPriceRange from './components/CurrentPriceRange'
import { usePathname } from 'next/navigation'
import { Tab, Tabs } from '@heroui/react'
import { Icon } from '@iconify/react/dist/iconify.js'
import AreaIcon from '@iconify-icons/solar/graph-outline';
import CandleIcon from '@iconify-icons/solar/soundwave-square-outline';
import dynamic from 'next/dynamic'
import { useCoinPriceStore } from '../../store/useCoinPriceStore'
import CustomLoading from '@/components/elements/CustomLoading'
import { TradingViewAreaTabs } from './components/TradingViewAreaTabs'

const TVChart = dynamic(() => import('../../../../fragments/tvChart/index'))


enum ChartType {
    CandleChart = 'candleChart',
    AreaChart = 'areaChart'
}

export const CoinPriceChartSection = () => {

    const [selectedChart, setSelectedChart] = useState<string>(ChartType.AreaChart)

    const { market } = useCoinPriceStore()

    const { setThemesColor, reset } = useTvChartTheme()

    const pathname = usePathname()

    useEffect(() => {
        setThemesColor({
            dark: "#191D20",
            light: "#F5F5F5"
        })

        return () => {
            if (!pathname.includes('price')) reset()
        }
    }, [pathname, reset, setThemesColor])

    return (
        <section className='py-12 space-y-8'>
            <div className='flex justify-between items-center gap-6'>
                <Tabs aria-label="charts" color='primary' variant='bordered' classNames={{ cursor: 'bg-transparent', tabContent: 'group-data-[selected=true]:!text-primary' }} selectedKey={selectedChart} onSelectionChange={(key) => setSelectedChart(key as string)}>
                    <Tab key={ChartType.AreaChart} title={<Icon icon={AreaIcon} width={24} />} />
                    <Tab key={ChartType.CandleChart} title={<Icon icon={CandleIcon} width={24} />} />
                </Tabs>
                <CurrentPriceRange />
            </div>
            <div className="w-full h-[400px] relative">
                {
                    selectedChart === ChartType.CandleChart
                        ?
                        <Suspense fallback={<div className='h-full w-full flex items-center justify-center'><CustomLoading/></div>}>
                            <TVChart market={market ?? ''} />
                        </Suspense>
                        :
                        <TradingViewAreaTabs market={market ?? ''}/>
                }
            </div>
        </section>
    )
}
