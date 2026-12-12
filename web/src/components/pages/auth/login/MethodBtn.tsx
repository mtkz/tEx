import React from 'react'
import { Icon } from '@iconify/react';
import Letter from '@iconify-icons/solar/letter-outline';
import smartPhone from '@iconify-icons/solar/smartphone-outline';
import altArrowRight from '@iconify-icons/solar/alt-arrow-right-outline';
import { cn } from '@/lib/utils';
import { MethodT, useLoginStore } from './useLoginStore';
import { useTranslation } from 'react-i18next';

type VerifyMethodSchema = {
    icon: React.ReactNode,
    title: string,
    subtitle: string,
    key: MethodT
}

interface MethodBtnProps {
    method: MethodT,
    isSelected?: boolean,
    isDisable?: boolean,
    value?: string
}

export const MethodBtn = ({ method, isSelected, isDisable, value }: MethodBtnProps) => {

    const setLoginMethod = useLoginStore(state => state.setLoginMethod)

    let verifymethod: VerifyMethodSchema

    const { t } = useTranslation('auth')

    switch (method) {
        case '2FA':
            verifymethod = {
                icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" className='[&_*]:fill-content4'>
                        <path fill="currentColor" d="M21.456 10.154c.123.659.19 1.348.19 2.067c0 5.624-3.764 9.623-9.449 9.623A9.84 9.84 0 0 1 2.353 12a9.84 9.84 0 0 1 9.844-9.844c2.658 0 4.879.978 6.583 2.566l-2.775 2.775V7.49c-1.033-.984-2.344-1.489-3.808-1.489c-3.248 0-5.888 2.744-5.888 5.993s2.64 5.999 5.888 5.999c2.947 0 4.953-1.686 5.365-4h-5.365v-3.839z" />
                    </svg>
                ),
                title:'verifyMethods.2FA.title',
                subtitle: 'verifyMethods.2FA.subtitle',
                key: '2FA'
            };
            break;
        case 'EMAIL':
            verifymethod = {
                icon: <Icon icon={Letter} className='text-content4' width={32} />,
                title: 'verifyMethods.EMAIL.title',
                subtitle: 'verifyMethods.EMAIL.subtitle',
                key: 'EMAIL'
            };
            break;
        case 'PHONE':
            verifymethod = {
                icon: <Icon icon={smartPhone} className='text-content4' width={32} />,
                title: 'verifyMethods.PHONE.title',
                subtitle: 'verifyMethods.PHONE.subtitle',
                key: 'PHONE'
            };
            break;
    }

    return (
        <button onClick={isDisable ? undefined : () => setLoginMethod({ method: verifymethod.key, value: value || '' })} className={cn('w-full flex justify-between items-center p-6 bg-content3 outline-1 hover:outline hover:outline-default-foreground rounded-small', (isDisable || isSelected) && 'hidden')}>
            <div className='flex items-center gap-3'>
                <div className='flex items-center justify-center rounded-full bg-content4-foreground w-12 h-12'>
                    {verifymethod.icon}
                </div>
                <div className='flex flex-col items-start [&>span]:block'>
                    <span className='text-xl'>{t(verifymethod.title)}</span>
                    <span className='text-content4-foreground'>{t(verifymethod.subtitle)}</span>
                </div>
            </div>
            <Icon icon={altArrowRight} className='text-content4-foreground rtl:rotate-180' width={24} />
        </button>
    )
}
