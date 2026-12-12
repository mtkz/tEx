'use client'
import React, { useState } from 'react'
import { Icon } from "@iconify/react"
import TransferVerticalIcon from "@iconify-icons/solar/transfer-vertical-bold"
import { CustomButton } from '@/components/elements/CustomButton'
import { cn } from '@heroui/react'
import { useBuyCoinPriceStore } from '../store/useBuyCoinPriceStore'

interface RateDisplayWrapperProps {
    isFirstContent?: boolean,
    responseData?: {rate: string, price: string}
}

export const BuyCoinRateDisplay = ({ isFirstContent = true, responseData }: RateDisplayWrapperProps) => {

    const [isSwap, setIsSwap] = useState(false)

    const { convertRate: { rate, price }, buyCoinSymbol, spendCoinSymbol } = useBuyCoinPriceStore()

    return (
        <div className={cn('flex items-center gap-2', (!rate && !responseData?.rate) && 'hidden')}>
            {
                isFirstContent
                &&
                <div className='flex items-center gap-2'>
                    <CustomButton size='fitIcon' isIconOnly variant='solid' radius='full' className='hover:text-primary p-1' onPress={() => setIsSwap(prev => !prev)}>
                        <Icon icon={TransferVerticalIcon} width={12} />
                    </CustomButton>
                </div>
            }
            <div className='flex items-center gap-1 rtl:flex-row-reverse text-xs'>
                <div className='flex gap-0.5 rtl:flex-row-reverse'>
                    <span>1</span>
                    <span>{isSwap ? buyCoinSymbol : spendCoinSymbol}</span>
                </div>
                <span>≈</span>
                <div className='flex gap-0.5 rtl:flex-row-reverse'>
                    <span>{isSwap ? responseData?.price || price : responseData?.rate || rate}</span>
                    <span>{isSwap ? spendCoinSymbol : buyCoinSymbol}</span>
                </div>
            </div>
        </div>
    )
}
