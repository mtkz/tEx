import { Skeleton } from '@heroui/react'
import React from 'react'

export const IbanSingleItemSkelton = () => {
    return (
        <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
                <div className='flex items-center gap-2'>
                    <Skeleton className='rounded-full w-8 h-8' />
                    <Skeleton className='rounded-small w-16 h-5' />
                </div>
                <Skeleton className='rounded-full w-12 h-6' />
            </div>
            <Skeleton className='rounded-small w-56 h-5' />
        </div>
    )
}
