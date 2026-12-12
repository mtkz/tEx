'use client'
import React, { useEffect, useState } from 'react'
import useGetCoinPriceQuery from '@/queries/public/useGetCoinPriceQuery'
import { useParams } from 'next/navigation'
import { useCurrencyInfoQuery } from '../spot/infoTab/useCurrencyInfoQuery'
import { useCoinPriceStore } from './store/useCoinPriceStore'
import { useTranslation } from 'react-i18next'
import { TokenPriceCard } from './sections/tokenPrice/TokenPriceCard'
import { CoinPriceChartSection } from './sections/chart/CoinPriceChartSection'
import { CoinPriceHistorySection } from './sections/priceTable/CoinPriceHistorySection'
import CoinPriceContentSection from './sections/content/CoinPriceContentSection'
import { BuyCoinSection } from './sections/buy/BuyCoinSection'
import { TopMoversSectionWrapper } from './sections/topMovers/components/TopMoversSectionWrapper'

export const CoinPricePage = () => {

  const [validMarket, setValidMarket] = useState<string>('')

  const { setCoinPriceData, reset } = useCoinPriceStore()

  const { coin_symbol } = useParams<{ coin_symbol: string }>()

  const { t } = useTranslation()

  // Run query only when original market is ready
  const { data: currencyInfoData } = useCurrencyInfoQuery({ currencySymbol: coin_symbol })
  const { data: coinPriceData } = useGetCoinPriceQuery({
    market: validMarket ?? '',
    options: { isEnabled: !!validMarket }
  })

  useEffect(() => {
    const title = t('head:CoinPricePage.title', { coinName: coinPriceData?.baseName, coinSymbol: coinPriceData?.baseSymbol })

    document.title = title
  }, [t, coinPriceData?.baseName, coinPriceData?.baseSymbol])

  useEffect(() => {
    if (currencyInfoData?.defaultQoute && coin_symbol) {
      setValidMarket(`${coin_symbol}_${currencyInfoData?.defaultQoute}`)
    }
  }, [currencyInfoData?.defaultQoute, coin_symbol])

  useEffect(() => {
    setCoinPriceData({
      defaultQoute: currencyInfoData?.defaultQoute || '',
      website: currencyInfoData?.website || '',
      whitePaper: currencyInfoData?.whitePaper || '',
      ...coinPriceData
    })
  }, [coinPriceData])

  useEffect(() => {
    const title = t('head:CoinPricePage.title', { coinName: coinPriceData?.baseName, coinSymbol: coinPriceData?.baseSymbol})

    document.title = title
  }, [t, coinPriceData?.baseName, coinPriceData?.baseSymbol])

  useEffect(() => {
    return () => {
      reset()
    }
  }, [])

  return (
    <main className="
      container-public
      smDesktop:grid-layout-coin-desktop 
      grid-layout-coin-tablet 
    ">
      <div className="area-price-card">
        <TokenPriceCard />
      </div>

      <div className="area-chart">
        <CoinPriceChartSection />
      </div>

      <div className="area-history">
        <CoinPriceHistorySection />
      </div>

      <div className="area-content">
        <CoinPriceContentSection />
      </div>

      <div className="area-buy max-smDesktop:py-12 smDesktop:pt-12">
        <BuyCoinSection />
      </div>

      <div className="area-movers max-smDesktop:py-12">
        <TopMoversSectionWrapper />
      </div>
    </main>
  )
}