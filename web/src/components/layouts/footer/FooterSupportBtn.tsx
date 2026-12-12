'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { Icon } from '@iconify/react/dist/iconify.js'
import Link from 'next/link'
import React from 'react'
import { useTranslation } from 'react-i18next'

type LabelT = {
    en: string,
    fa: string
}

type LinkT = {
    href: string,
    content: string
}

interface FooterSupportBtnProps {
    icon: string,
    link: LinkT,
    label: LabelT
}

interface PropsT {
    data: FooterSupportBtnProps
}

export const FooterSupportBtn = (props: PropsT) => {

    const { link, icon, label } = props.data

    const { i18n:{language} } = useTranslation()

    return (
        <CustomButton as={Link} href={link.href} target='_blank' rel="noopener noreferrer" size='fitIcon' color='primary' variant='light' className='p-3 bg-primary/20 gap-2' startContent={<Icon icon={`solar:${icon}`} width="32" height="32" />}>
            <div className='flex flex-col'>
                <span className='text-sm text-default-foreground'>{language === 'fa' ? label.fa : label.en}</span>
                <span className='text-xl-medium'>{link.content}</span>
            </div>
        </CustomButton>
    )
}
