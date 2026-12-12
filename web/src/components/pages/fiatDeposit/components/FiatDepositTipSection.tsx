'use client'
import React from 'react'
import { useTranslation } from 'react-i18next';
import { TipBox } from '../../deposit/component/TipBox';
import { cn } from '@/lib/utils';
import { useParams } from 'next/navigation';
import { FiatDepositRouteT } from '@/utils/routes';

export const FiatDepositTipSection = () => {

    const { t } = useTranslation('dashboard')

    const {depositType} = useParams<{ depositType: FiatDepositRouteT }>()

    return (
        <div className='flex flex-col gap-6 basis-full mdDesktop:basis-[453px]'>
            <TipBox title={t('common:tips')}>
                <ul className='list-disc ltr:pl-5 rtl:pr-5 flex flex-col gap-6'>
                    <li>{t('fiatDepositTips.tip-1')}</li>
                    <li>{t('fiatDepositTips.tip-2')}</li>
                    <li className={cn(depositType !== 'verified-deposit' && 'hidden')}>{t('fiatDepositTips.tip-3')}</li>
                </ul>
            </TipBox>
        </div>
    )
}
