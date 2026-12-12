'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import { FiatDepositRouteT } from '@/utils/routes'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { cardIcon } from 'public/assets/images'
import React from 'react'
import { Trans, useTranslation } from 'react-i18next'
import PayaScheduleModal from './PayaScheduleModal'

export const HeaderBox = () => {

    const { t } = useTranslation('dashboard')

    const {depositType} = useParams<{depositType: FiatDepositRouteT}>()

    return (
        <CustomCard className='p-4 flex-row gap-4 items-center'>
            <Image src={cardIcon} alt='card icon' width={112} height={64} priority/>
            <div className='flex flex-col gap-2'>
                <div className='[&>*]:inline'>
                    <Trans
                        t={t}
                        i18nKey={'fiatDepositHeaderBox.text-1'}
                        values={{ amount: t(`fiatDepositHeaderBox.amount.${depositType === 'card-to-card' ? 'under' : 'over'}`) }}
                        className='[&>*]:inline'
                        components={{
                            mark: <span className='text-primary' />
                        }}
                    />
                </div>
                <div className='[&>*]:inline'>
                    <Trans
                        t={t}
                        i18nKey={'fiatDepositHeaderBox.text-2'}
                        values={{ time: t(`fiatDepositHeaderBox.chargeTime.${depositType === 'verified-deposit' ? 'paya' : 'general'}`) }}
                        className='[&>*]:inline'
                        components={{
                            actionMark: depositType !== 'verified-deposit' ? <span className='text-primary' /> : <PayaScheduleModal/>
                        }}
                    />
                </div>
            </div>
        </CustomCard>
    )
}
