import React from 'react'
import { Icon, IconifyIcon } from '@iconify/react';
import ArrowIcon from '@iconify-icons/solar/alt-arrow-right-outline';
import Link from 'next/link';

interface DepositOptionProps {
    icon: IconifyIcon,
    title: string,
    description: string,
    href: string
}

export const TransactionOptionWrapper = ({description, icon, title, href}:DepositOptionProps) => {
  return (
    <Link href={href} className='flex items-center justify-between gap-3 rounded-small bg-default-surface p-2 min-h-20'>
        <div className='flex items-center gap-2'>
            <div className='flex shrink-0 items-center justify-center w-8 h-8 rounded-full bg-content4-foreground text-content4'>
                <Icon icon={icon} width={24}/>
            </div>
            <div className='flex flex-col'>
                <span className='text-base-medium'>{title}</span>
                <span className='text-sm text-foreground-400'>{description}</span>
            </div>
        </div>
        <Icon icon={ArrowIcon} width={24} className='rtl:rotate-180'/>
    </Link>
  )
}
