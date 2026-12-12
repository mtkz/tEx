'use client'
import { Tooltip } from '@heroui/react'
import React from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { useTranslation } from 'react-i18next'
import { CustomButton } from '../../../elements/CustomButton'
import Link from 'next/link'
import { ROUTES } from '@/utils/routes'
import { Icon } from '@iconify/react';
import DownloadIcon from '@iconify-icons/solar/download-outline';


export const DownloadTooltip = () => {

    const { t } = useTranslation('download')

    return (
        <Tooltip
            showArrow
            placement='bottom-end'
            className='p-4'
            content={
                <div className='flex flex-col gap-4 items-center'>
                    <div className='w-fit h-fit p-4 rounded-lg bg-white'>
                        <QRCodeCanvas
                            value={'download link'}
                            size={142}
                        />
                    </div>
                    <div className='flex flex-col items-center'>
                        <span>{t('downloadTooltip.text1')}</span>
                        <span>{t('downloadTooltip.text2', { ios: t('common:ios'), android: t('common:android') })}</span>
                    </div>
                    <CustomButton aria-label='download option' size='md' as={Link} href={ROUTES.download} color='primary'>{t('downloadTooltip.cta')}</CustomButton>
                </div>
            }
        >
            <CustomButton variant='light' isIconOnly size='fitIcon'>
                <Icon icon={DownloadIcon} width={24}/>
            </CustomButton>
        </Tooltip>
    )
}
