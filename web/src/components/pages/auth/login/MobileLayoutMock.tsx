'use client'
import { Avatar } from '@heroui/react'
import React from 'react'
import { Icon } from '@iconify/react'
import Search from '@iconify-icons/solar/magnifer-outline'
import Scanner from '@iconify-icons/solar/scanner-outline'
import chat from '@iconify-icons/solar/dialog-2-outline'
import bell from '@iconify-icons/solar/bell-outline'
import { useTranslation } from 'react-i18next'

export const MobileLayoutMock = () => {

    const { t } = useTranslation('common')

    return (
        <div className='border border-divider rounded-small border-b-0 p-2 w-[300px] flex flex-col gap-3'>
            <div className='flex items-center justify-between w-full gap-1'>
                <Avatar size='sm' className='opacity-10' />
                <div className='p-2 border border-divider rounded-full flex items-center gap-2 flex-1 opacity-40'>
                    <Icon icon={Search} className='text-divider' />
                    <span className='text-divider text-xs'>{t('search')}</span>
                </div>
                <div className='flex items-center gap-1'>

                    <div className='relative'>
                        <Icon icon={Scanner} width={16} />
                        <div className='w-8 h-8 rotate-45 bg-primary absolute left-1/2 -translate-x-1/2 top-6'></div>
                        <div className='flex flex-col items-center justify-center gap-1 absolute bg-primary top-6 left-1/2 -translate-x-1/2 p-2 rounded-medium'>
                            <Icon icon={Scanner} width={48} className='text-primary-foreground'/>
                            <span className='text-sm-semibold text-primary-foreground block whitespace-nowrap'>{t('auth:scanNow')}</span>
                        </div>
                    </div>

                    <Icon icon={chat} width={16} className='opacity-50 text-divider' />
                    <Icon icon={bell} width={16} className='opacity-50 text-divider' />
                </div>
            </div>
            <div className='flex flex-col gap-2'>
                <div className='flex gap-2'>
                    <div className='bg-divider/5 flex-1 h-[46px] rounded-small'></div>
                    <div className='bg-divider/5 flex-1 h-[46px] rounded-small'></div>
                </div>
                <div className='flex gap-2'>
                    <div className='bg-divider/5 flex-1 h-[24px] rounded-small'></div>
                    <div className='bg-divider/5 flex-1 h-[24px] rounded-small'></div>
                    <div className='bg-divider/5 flex-1 h-[24px] rounded-small'></div>
                    <div className='bg-divider/5 flex-1 h-[24px] rounded-small'></div>
                    <div className='bg-divider/5 flex-1 h-[24px] rounded-small'></div>
                    <div className='bg-divider/5 flex-1 h-[24px] rounded-small'></div>
                </div>
            </div>
        </div>
    )
}
