'use client'
import { StaticImageData } from 'next/image'
import { homeFeature1Img, homeFeature2Img, homeFeature3Img, homeFeature4Img } from 'public/assets/images'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { FeatureCard } from './FeatureCard'

type FeatureItemT = {
    key: number,
    img: StaticImageData | string,
    title: string,
    description: string
}

export const FeaturesWrapper = () => {

    const {t} = useTranslation('home')

    const FeaturesList:FeatureItemT[] = [
        {
            key: 1,
            img: homeFeature1Img,
            title: t('featuresSection.features.feature-1.title'),
            description: t('featuresSection.features.feature-1.description'),
        },
        {
            key: 2,
            img: homeFeature2Img,
            title: t('featuresSection.features.feature-2.title'),
            description: t('featuresSection.features.feature-2.description'),
        },
        {
            key: 3,
            img: homeFeature3Img,
            title: t('featuresSection.features.feature-3.title'),
            description: t('featuresSection.features.feature-3.description'),
        },
        {
            key: 4,
            img: homeFeature4Img,
            title: t('featuresSection.features.feature-4.title'),
            description: t('featuresSection.features.feature-4.description'),
        },
    ]

    return (
        <div className='grid grid-cols-4 gap-x-4 gap-y-8 max-smDesktop:grid-cols-2'>
            {
                FeaturesList.map((feature) => (
                    <FeatureCard key={feature.key} props={feature}/>
                ))
            }
        </div>
    )
}
