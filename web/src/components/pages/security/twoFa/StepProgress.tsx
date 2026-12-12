'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import React from 'react'
import { Icon } from '@iconify/react'
import Check from '@iconify-icons/solar/unread-outline'

interface StepProgressProps {
    step: number | string,
    label: string,
    isCurrent?: boolean
    isPassed?: boolean
}

export const StepProgress = ({ isCurrent, label, step, isPassed }: StepProgressProps) => {

    return (
        <div className='flex flex-col items-center gap-1'>
            <CustomButton 
                className='cursor-default' 
                radius='full' 
                isIconOnly 
                color={isCurrent ? 'primary' : 'default'} 
                variant={isCurrent ? 'solid' : 'bordered'}
                >
                    {isPassed ? <Icon icon={Check} width={24}/> : step}
                </CustomButton>
            <span>{label}</span>
        </div>
    )
}
