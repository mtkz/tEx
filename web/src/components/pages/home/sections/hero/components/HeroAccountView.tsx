import { CustomCard } from '@/components/elements/CustomCard'
import HeadingNavs from '@/components/pages/dashboard/components/HeadingNavs'
import { EquityTrendChart } from '@/components/pages/dashboard/overview/components/EquityTrendChart'
import EstimatedBalance from '@/components/pages/dashboard/overview/components/EstimatedBalance'
import React from 'react'

export const HeroAccountView = () => {
  return (
    <div className='flex gap-6 justify-between smDesktop:h-[300px] [&>*]:flex-1 max-smDesktop:flex-col'>
      <CustomCard className='bg-transparent border-1 border-divider py-8 px-6 justify-between max-smDesktop:gap-12'>
        <EstimatedBalance classNames={{base: 'gap-6', balanceWrapper:{amount: 'text-4xl-semibold', symbol: 'text-2xl', equal: 'text-xl', base: 'gap-1'}}}/>
        <HeadingNavs type="overview" />
      </CustomCard>
      <CustomCard className='bg-transparent border-1 border-divider min-h-[300px] justify-between'>
        <EquityTrendChart />
      </CustomCard>
    </div>
  )
}
