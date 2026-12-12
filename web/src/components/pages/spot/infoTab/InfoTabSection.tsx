'use client'

import React from 'react'
import { getBaseAndQuoteFromPair } from '@/utils'
import { useCurrencyInfoQuery } from './useCurrencyInfoQuery'
import CustomLoading from '@/components/elements/CustomLoading'
import CurrencyDisplay from '@/components/elements/CurrencyDisplay'
import CurrencyDetails from './CurrencyDetails'
import AboutCurrency from './AboutCurrency'

interface InfoTabSectionProps {
    market: string
}

const InfoTabSection = ({market}:InfoTabSectionProps) => {

  const { base } = getBaseAndQuoteFromPair(market ?? '')
  const { data, isLoading } = useCurrencyInfoQuery({currencySymbol: base})

  if (isLoading) {
    return (
      <div className='h-full w-full flex items-center justify-center'>
        <CustomLoading />
      </div>
    )
  }

  return (
    <div className='flex gap-12 flex-wrap lg:flex-none lg:[&>*]:flex-1'>
      <div className='space-y-4 lg:w-fit w-full'>
        <CurrencyDisplay SymbolURL={data?.currency.iconUrl} symbol={base} currencyName={data?.name} variants='withName' />
        <CurrencyDetails data={data} />
      </div>
      <AboutCurrency about={{en: data?.aboutEn, fa: data?.aboutFa}} />
    </div>
  )
}

export default InfoTabSection