'use client'
import { NetworkT } from '@/queries/public/useGetAllNetworksQuery'
import { formatDuration } from '@/utils'
import { usePathname, useSearchParams } from 'next/navigation'
import React from 'react'
import { useTranslation } from 'react-i18next'

interface NetworkDetailsProps {
    network: NetworkT
}

export const NetworkDetails = ({ network }: NetworkDetailsProps) => {

    const { t } = useTranslation('deposit')

    const searchParams = useSearchParams()
    const pathname = usePathname()

    return (
        <div className='flex flex-col items-start direction-rtl'>
            {
                pathname.includes('deposit')
                    ?
                    <>
                        <span className='text-xs-medium text-foreground-400'>{t('expectedArrival')} = {formatDuration(network.depositExpectedArrival)}</span>
                        <span className='text-xs-medium text-foreground-400'>{t('depositCrediting')} = {network.depositCrediting} {t('confirmations')}</span>
                    </>
                    :
                    <>
                        <span className='text-xs-medium text-foreground-400'>{t('expectedArrival')} = {formatDuration(network.withdrawExpectedArrival)}</span>
                        <div className='text-xs-medium text-foreground-400 flex items-center gap-0.5'>
                            <span className='rtl:order-1 ltr:order-3'>{t('common:fee')}</span>
                             <span className='order-2'>=</span>
                            <span className='flex gap-0.5 rtl:order-3 ltr:order-1'>
                                <span>{searchParams.get('currency')}</span>
                                <span>{network.feeWithdraw}</span>
                            </span>
                        </div>
                    </>
            }
        </div>
    )
}
