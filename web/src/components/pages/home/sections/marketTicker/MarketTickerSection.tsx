import React from 'react'
import { MarketCard } from './MarketCard'
// import footerMockData from '@/components/layouts/footer/footerMockData.json'
// import { DownloadAppBtn } from './DownloadAppBtn'

export const MarketTickerSection = () => {

    // const downloadBtns = footerMockData.download_options_hero

    return (
        <section className='flex items-stretch gap-4 w-full'>
            <MarketCard />
            {/* <div className='flex flex-col gap-3'>
                <DownloadAppBtn downloadLinkProps={downloadBtns.option_1} btnProps={{variant:'solid', className:'text-background'}}/>
                <DownloadAppBtn downloadLinkProps={downloadBtns.option_2} btnProps={{variant:'bordered'}}/>
            </div> */}
        </section>
    )
}