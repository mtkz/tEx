import React from 'react'
import { HeroSectionWrapper } from './sections/hero/HeroSectionWrapper'
import { MarketTickerSection } from './sections/marketTicker/MarketTickerSection'
import { FeaturesSection } from './sections/features/FeaturesSection'
import { ConvertSection } from './sections/convert/ConvertSection'
import { DownloadOptionsSection } from './sections/downloadOptions/DownloadOptionsSection'
import { HomeFaqSection } from './sections/faq/HomeFaqSection'
import { LiveCoinPriceSection } from './sections/liveCoinPrice/LiveCoinPriceSection'

export const HomePage = () => {
  return (
    <main className='container-public overflow-hidden' id='homePage'>
      <HeroSectionWrapper />
      <MarketTickerSection />
      <div className='space-y-16 mt-16'>
        <LiveCoinPriceSection/>
        <FeaturesSection />
        <ConvertSection />
        <DownloadOptionsSection/>
        <HomeFaqSection/>
      </div>
    </main>
  )
}
