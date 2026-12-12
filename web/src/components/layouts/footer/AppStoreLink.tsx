'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { useTranslation } from 'react-i18next'

type TitleT = {
    en: string,
    fa: string
}

interface AppStoreLinkProps {
    icon: string,
    href: string,
    isSoon: boolean,
    platform: TitleT,
    label: TitleT
}

interface PropsT {
    data: AppStoreLinkProps
}

export const AppStoreLink = (props: PropsT) => {

    const { platform, icon, label, href, isSoon } = props.data

    const { t, i18n: { language } } = useTranslation('common')

    return (
        <CustomButton as={isSoon ? 'div' : Link} href={isSoon ? undefined : href} target='_blank' size='fitIcon' variant='ghost' className='p-2 gap-2 h-[52px] !min-w-[160px] justify-start relative group !bg-transparent overflow-hidden border-1 border-divider hover:border-primary' startContent={<Image src={icon} alt={platform.en} width={32} height={32}/>}>
            <div className='flex flex-col items-start'>
                <span className='text-xs text-foreground-400 leading-none'>{language === 'fa' ? label.fa : label.en}</span>
                <span className='text-lg-medium'>{language === 'fa' ? platform.fa : platform.en}</span>
            </div>
            <div className={cn('absolute flex items-center justify-center inset-0 bg-primary/20 backdrop-blur-md transition-all duration-300 opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 pointer-events-none z-10', !isSoon && 'hidden')}>
                {t('comingSoon')}
            </div>
        </CustomButton>
    )
}