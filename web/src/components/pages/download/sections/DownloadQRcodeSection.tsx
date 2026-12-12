'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import { QRCodeCanvas } from 'qrcode.react'
import React from 'react'
import { useTranslation } from 'react-i18next'

export const DownloadQRcodeSection = () => {

    const { t } = useTranslation('download')

    return (
        <section className='pt-12'>
            <CustomCard className='bg-transparent border border-divider px-6 py-4 flex-row justify-between items-center'>
                <div className='space-y-3'>
                    <h2 className='text-xl-semibold'>{t('qrCodeSection.title')}</h2>
                    <p className=''>{t('qrCodeSection.subtitle')}</p>
                </div>
                <div className='w-fit h-fit p-4 rounded-small bg-white'>
                    <QRCodeCanvas
                        value={'download link'}
                        size={112}
                    />
                </div>
            </CustomCard>
        </section>
    )
}
