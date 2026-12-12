'use client'
import { AppStoreLink } from '@/components/layouts/footer/AppStoreLink'
import { DefaultSettingsResponseT } from '@/queries/public/useGetFooterQuery'
import Image from 'next/image'
import { downloadOptionImgDark } from 'public/assets/images'
import React from 'react'
import { useTranslation } from 'react-i18next'

interface DownloadHeroSectionProps {
    downloadOptionsData: Pick<DefaultSettingsResponseT, 'download_options_section'>
}

export const DownloadHeroSection: React.FC<DownloadHeroSectionProps> = ({downloadOptionsData}) => {

    const {t, i18n:{language}} = useTranslation('download')

    return (
        <section className='py-16 flex flex-wrap-reverse justify-between items-center max-smDesktop:gap-8'>
            <div className='flex flex-col gap-8'>
                <div className='flex flex-col gap-6 max-w-[608px]'>
                    <h1 className='text-4xl-semibold'>{t('pageTitle')}</h1>
                    <p>{t('pageSubtitle')}</p>
                </div>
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
