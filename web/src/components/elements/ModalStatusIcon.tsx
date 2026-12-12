import React from 'react'
import { Icon } from "@iconify/react"
import CheckCircleIcon from "@iconify-icons/solar/check-circle-bold"
import WarningCircleIcon from "@iconify-icons/solar/danger-circle-bold"
import InfoCircleIcon from "@iconify-icons/solar/info-circle-bold"
import { cn } from '@/lib/utils'

interface ModalStatusIconProps {
    type: 'success' | 'warning' | 'info',
    size?: number
}

export const ModalStatusIcon = ({size, type}:ModalStatusIconProps) => {

    const status = {
        success: {
            color: 'bg-success/20',
            border: 'border-success',
            icon: CheckCircleIcon
        },
        warning: {
            color: 'bg-warning/20',
            border: 'border-warning',
            icon: WarningCircleIcon
        },
        info: {
            color: 'bg-primary/20',
            border: 'border-primary',
            icon: InfoCircleIcon
        },
    }

    return (
        <div className='w-[96px] rounded-full overflow-hidden' style={{width: size}}>
            <div className={cn('p-2 bg-primary/20 w-full h-full', status[type].color)}>
                <div className={cn('p-2 bg-primary/20 border border-primary rounded-full w-full h-full', status[type].color, status[type].border)}>
                    <Icon icon={status[type].icon || InfoCircleIcon} className='w-full h-full' />
                </div>
            </div>
        </div>
    )
}
