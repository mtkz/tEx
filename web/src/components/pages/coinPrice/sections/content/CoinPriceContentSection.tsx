'use client'
import useGetCoinPriceContentQuery from '@/queries/public/useGetCoinPriceContentQuery'
import { useParams } from 'next/navigation'
import React from 'react'
import { useTranslation } from 'react-i18next'
import DOMPurify from "dompurify"

export default function CoinPriceContentSection() {

    const { t, i18n: { language } } = useTranslation('coin-price')

    const { coin_symbol } = useParams()

    const {data: contentData} = useGetCoinPriceContentQuery({lang: language, symbol: coin_symbol as string})

    return (
        <section className='py-12 space-y-6'>
            <h2 className='text-xl-semibold'>{t('contentSection.pageTitle', {coin: String(coin_symbol).toUpperCase()})}</h2>
            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(contentData?.message.content.rendered ?? '')}}/>
        </section>
    )
}
