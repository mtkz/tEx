'use client'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { SectionTitleHolder } from '../../components/SectionTitleHolder'
import Image from 'next/image'
import { convertDemoDark, convertDemoDarkFa, convertDemoLight, convertDemoLightFa } from 'public/assets/images'
import { useTheme } from 'next-themes'
import { CustomButton } from '@/components/elements/CustomButton'
import { Icon } from '@iconify/react/dist/iconify.js'
import Link from 'next/link'
import { ROUTES } from '@/utils/routes'

export const ConvertSection = () => {

    const { t, i18n:{language} } = useTranslation('home')
    const { theme } = useTheme()

    return (
        <section className='py-12 flex items-center justify-between gap-16 max-smDesktop:gap-8'>
            <Image src={theme === 'dark' ? language === 'fa' ? convertDemoDarkFa : convertDemoDark : language === 'fa' ? convertDemoLightFa : convertDemoLight} alt='convert demo image' width={445} height={388} className='max-smDesktop:w-[350px]'/>
            <div className='flex flex-col gap-8'>
                <SectionTitleHolder title={t('convertSection.title')} subtitle={t('convertSection.subtitle')} />
                <CustomButton as={Link} href={ROUTES.convert()} variant='bordered' className='w-fit' endContent={<Icon icon='solar:alt-arrow-right-outline' className='rtl:rotate-180'/>}>
                    {t('convertSection.cta')}
                </CustomButton>
            </div>
        </section>
    )
}
