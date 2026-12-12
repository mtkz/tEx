'use client'
import LogoIcon from '@/components/elements/LogoIcon'
import React from 'react'
import { useTranslation } from 'react-i18next'

export const FooterBrand = () => {

    const { t } = useTranslation('brand')

    return (
        <div className='flex items-center rtl:gap-2'>
            <LogoIcon width={72} />
            <div className='h-[58px]'>
                <div className='text-4xl-bold relative'>
                    {t('brandName')}
                    <span className='text-sm text-primary-400 absolute ltr:-bottom-4 rtl:-bottom-5 whitespace-nowrap right-0'>{t('brandSlogan-1')}</span>
                </div>
            </div>
        </div>
    )
}
