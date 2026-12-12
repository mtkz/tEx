'use client'
import React from 'react'
import { Icon } from '@iconify/react'
import arrow from '@iconify-icons/solar/round-arrow-left-outline'
import { CustomButton } from '../elements/CustomButton'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'

interface PageTitleProps {
    title: string,
    isLocalBackward?: boolean,
    link?: string,
    isOnlyTitle?: boolean
}

export const PageTitle = ({ title, isLocalBackward, link, isOnlyTitle = false }: PageTitleProps) => {

    const router = useRouter()

    const { t } = useTranslation()

    return (
        <div className='flex items-center gap-2 mb-6'>
            {
                !isOnlyTitle
                &&
                <CustomButton size='sm' variant='light' isIconOnly radius='full' onClick={isLocalBackward ? () => router.back() : () => router.push(link as string)}>
                    <Icon icon={arrow} width={24} className='rtl:rotate-180' />
                </CustomButton>
            }
            <span className='text-2xl-semibold capitalize'>{t(title)}</span>
        </div>
    )
}
