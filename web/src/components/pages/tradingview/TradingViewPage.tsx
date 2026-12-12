'use client'
import { TVChart } from '@/components/fragments'
import { useTheme } from 'next-themes'
import { useParams, useSearchParams } from 'next/navigation'
import React, { useEffect } from 'react'

export const TradingViewPage = () => {

    const { market_pair } = useParams<{ market_pair: string }>()

    const searchParams = useSearchParams()
    const theme = searchParams.get('theme')

    const { setTheme, themes } = useTheme()

    useEffect(() => {
        if (!theme) return
        if (themes.includes(theme)) {
            setTheme(theme)
        } else {
            setTheme('dark')
        }
    }, [theme])

    return (
        <div className='h-screen no-gapify'>
            <TVChart market={market_pair} />
        </div>
    )
}
