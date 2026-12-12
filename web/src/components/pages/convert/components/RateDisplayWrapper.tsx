'use client'
import React, { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { Icon } from "@iconify/react"
import TransferVerticalIcon from "@iconify-icons/solar/transfer-vertical-bold"
import { CustomButton } from '@/components/elements/CustomButton'
import { useConvertStore } from '../hooks/useConvertStore'
import { CircularProgress, cn } from '@heroui/react'
import { useConvertCountdownStore } from '../hooks/useConvertCountdownStore'
import { formatWithCommas } from '@/utils'

interface RateDisplayWrapperProps {
    isFirstContent?: boolean,
    responseData?: {rate: string, price: string}
}

export const RateDisplayWrapper = ({ isFirstContent = true, responseData }: RateDisplayWrapperProps) => {

    const { watch } = useFormContext()
    const [isSwap, setIsSwap] = useState(false)

    const receivedSymbol = watch('receivedSymbol')
    const consumeSymbol = watch('consumeSymbol')
    const { convertRate: { rate, price } } = useConvertStore()
    const remaining = useConvertCountdownStore((s) => s.remaining)

    return (
        <div className={cn('flex items-center gap-2', (!rate && !responseData?.rate) && 'hidden')}>
            {
                isFirstContent
                &&
                <div className='flex items-center gap-2'>
                    <CircularProgress value={remaining ? remaining * 10 : 0} size='sm' />
                    <CustomButton size='sm' isIconOnly variant='light' className='text-default-400 hover:text-primary' onPress={() => setIsSwap(prev => !prev)}>
                        <Icon icon={TransferVerticalIcon} width={24} className='rotate-90' />
                    </CustomButton>
                </div>
            }
            <div className='flex items-center gap-1 rtl:flex-row-reverse'>
                <div className='flex gap-0.5 rtl:flex-row-reverse'>
                    <span>1</span>
                    <span>{isSwap ? receivedSymbol : consumeSymbol}</span>
                </div>
                <span>≈</span>
                <div className='flex gap-0.5 rtl:flex-row-reverse'>
                    <span>{isSwap ? formatWithCommas(responseData?.price || price) : formatWithCommas(responseData?.rate || rate)}</span>
                    <span>{isSwap ? consumeSymbol : receivedSymbol}</span>
                </div>
            </div>
        </div>
    )
}
