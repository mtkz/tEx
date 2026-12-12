'use client'
import React from 'react'
import { useTranslation } from 'react-i18next';
import { TipBox } from '../../deposit/component/TipBox';

export const FiatWithdrawTipSection = () => {

    const { t } = useTranslation('dashboard')

    return (
        <div className='flex flex-col gap-6 basis-full mdDesktop:basis-[453px]'>
            <TipBox title={t('common:tips')}>
                <ul className='list-disc ltr:pl-5 rtl:pr-5 flex flex-col gap-6'>
                    <li>{t('fiatWithdrawTip')}</li>
                </ul>
            </TipBox>
        </div>
    )
}
