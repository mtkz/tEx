'use client'
import { CustomButton, CustomButtonProps } from '@/components/elements/CustomButton'
import { cn } from '@/lib/utils'
import { Icon } from '@iconify/react/dist/iconify.js'
import Link from 'next/link'
import React from 'react'
import { useTranslation } from 'react-i18next'

type PlatformNameT = {
    fa: string,
    en: string
}

type BtnPropsT = Pick<CustomButtonProps, 'className' | 'variant'>

interface DownloadLinkPropsT {
    icon: string,
    platform: PlatformNameT,
    href: string,
    isSoon?: boolean
}

interface DownloadAppBtnProps {
    downloadLinkProps: DownloadLinkPropsT,
    btnProps: BtnPropsT
}

export const DownloadAppBtn: React.FC<DownloadAppBtnProps> = (DownloadAppBtnProps) => {

    const { href, icon, platform, isSoon } = DownloadAppBtnProps.downloadLinkProps

    const { i18n: { language } } = useTranslation()

    return (
        <CustomButton
            as={isSoon ? Link : 'div'}
            role={isSoon ? 'div' : 'button'}
            color='primary'
            startContent={<Icon icon={icon} width={28}/>}
            href={href}
            size='fitIcon'
            className={cn('!text-3xl-semibold px-20 !h-16 max-h-16 gap-2', DownloadAppBtnProps.btnProps.className)}
            variant={DownloadAppBtnProps.btnProps.variant}
        >
            {language === 'fa' ? platform.fa : platform.en}
        </CustomButton>
    )
}
