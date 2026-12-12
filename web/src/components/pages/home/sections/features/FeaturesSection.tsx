'use client'
import React from 'react'
import { SectionTitleHolder } from '../../components/SectionTitleHolder'
import { useTranslation } from 'react-i18next'
import { FeaturesWrapper } from './components/FeaturesWrapper'
import SvgWatermarkCoin1 from '@/components/icons/WatermarkCoin1'

export const FeaturesSection = () => {

    const { t } = useTranslation('home')

    return (
        <section className='py-12 space-y-16 relative'>
            <SvgWatermarkCoin1 className='absolute ltr:-right-40 rtl:-left-40 opacity-30 [&_*]:!fill-divider max-smDesktop:hidden'/>
            <SectionTitleHolder title={t('featuresSection.title')} subtitle={t('featuresSection.subtitle')} />
            <FeaturesWrapper/>
        </section>
    )
}
