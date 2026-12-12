'use client'
import React from 'react'
import useGetFooterQuery from '@/queries/public/useGetFooterQuery'
import { DownloadHeroSection } from './sections/DownloadHeroSection'
import { DownloadQRcodeSection } from './sections/DownloadQRcodeSection'
import { DownloadFaqSection } from './sections/DownloadFaqSection'

export const DownloadPage = () => {

    const { data: downloadOptionsData } = useGetFooterQuery()

    return (
        <main className='container-public overflow-hidden'>
            <DownloadHeroSection downloadOptionsData={downloadOptionsData}/>
            <DownloadQRcodeSection/>
            <DownloadFaqSection FaqsData={downloadOptionsData}/>
        </main>
    )
}
