'use client'
import React from 'react'
import { SectionTitleHolder } from '../../components/SectionTitleHolder'
import { useTranslation } from 'react-i18next'
import { AppStoreLink } from '@/components/layouts/footer/AppStoreLink'
import Image from 'next/image'
import { downloadOptionImgDark } from 'public/assets/images'
import useGetFooterQuery from '@/queries/public/useGetFooterQuery'
import SvgWatermarkCoin2 from '@/components/icons/WatermarkCoin2'

export const DownloadOptionsSection = () => {

    const { t, i18n: { language } } = useTranslation('home')

    const { data: downloadOptionsData } = useGetFooterQuery()

    return (
        <section className='py-12 flex flex-wrap-reverse justify-between items-center max-smDesktop:gap-8 relative'>
            <SvgWatermarkCoin2 className='absolute top-10 ltr:-left-48 rtl:-right-48 opacity-50 [&_*]:!fill-divider max-smDesktop:hidden' />
            <div className='flex flex-col gap-8'>
                <SectionTitleHolder title={t('downloadOptionsSection.title')} subtitle={t('downloadOptionsSection.subtitle')} />
                {
                    downloadOptionsData.download_options_section.map((version) => (
                        <div key={version.version_type.en} className='flex flex-col gap-3'>
                            <h3 className='text-xs'>{language === 'fa' ? version.version_type.fa : version.version_type.en}</h3>
                            <div className='flex gap-4'>
                                {
                                    version.options.map((option) => (
                                        <AppStoreLink key={option.platform.en} data={option} />
                                    ))
                                }
                            </div>
                        </div>
                    ))
                }
            </div>
            <Image src={downloadOptionImgDark} alt='app view' width={438} height={456} className='mx-auto' />
        </section>
    )
}
