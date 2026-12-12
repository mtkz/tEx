"use client"
import { Tab, Tabs } from '@heroui/react'
import React, { Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next';
import CustomLoading from '@/components/elements/CustomLoading';
import dynamic from 'next/dynamic';

const TradingViewAreaLike = dynamic(() => import('../components/TradingViewAreaLike'))

enum TIME_FRAMES {
    Day1 = 'day_1',
    Day7 = 'day_7',
    Month1 = 'month_1',
    Month3 = 'month_3',
    Year1 = 'year_1'
}

export type TimeFrameObjT = {
    resolution: string;
    duration: number;
}

type ITimeFramesList = Record<TIME_FRAMES, TimeFrameObjT>

const timeFrames: ITimeFramesList = {
    [TIME_FRAMES.Day1]: {
        resolution: '5', //5minutes
        duration: 1 //1Day
    },
    [TIME_FRAMES.Day7]: {
        resolution: '15', //15minutes
        duration: 7 //7Days
    },
    [TIME_FRAMES.Month1]: {
        resolution: '60', // 60minutes => 1hour
        duration: 30 //30Day
    },
    [TIME_FRAMES.Month3]: {
        resolution: '180', // 180minutes => 3hour
        duration: 90 //90Days
    },
    [TIME_FRAMES.Year1]: {
        resolution: '1D', // 1Day
        duration: 365 // 365Days
    }
}

interface TradingViewAreaTabsProps {
    market: string
}

export const TradingViewAreaTabs: React.FC<TradingViewAreaTabsProps> = ({ market }) => {

    const [selectedTimeFrame, setSelectedTimeFrame] = useState<TIME_FRAMES>(TIME_FRAMES.Day1)

    const { t } = useTranslation('coin-price')

    return (
        <div className='flex flex-col gap-3 h-full'>
            <Tabs aria-label="time-frames" color='primary' variant='bordered' classNames={{ cursor: 'bg-transparent', tabContent: 'group-data-[selected=true]:!text-primary' }} selectedKey={selectedTimeFrame} onSelectionChange={(key) => setSelectedTimeFrame(key as TIME_FRAMES)}>
                {
                    Object.entries(timeFrames).map(([key]) => (
                        <Tab key={key} title={t(`chartViewSection.timeFrames.${key}`)} />
                    ))
                }
            </Tabs>

            <Suspense
                fallback={
                    <div className='h-full w-full flex items-center justify-center'>
                        <CustomLoading />
                    </div>
                }
            >
                <TradingViewAreaLike market={market ?? ''} timeFrame={{...timeFrames[selectedTimeFrame]}}/>
            </Suspense>
        </div>
    )
}
