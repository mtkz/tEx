import { CustomCard } from '@/components/elements/CustomCard'
import { CardBody, CardHeader, Skeleton } from '@heroui/react'
import React from 'react'

export const BackCardSkelton = () => {
  return (
    <CustomCard className='bg-default-surface min-h-fit p-3'>
      <CardHeader className='justify-between items-center'>
        <div className='flex items-center gap-2'>
          <Skeleton className='w-6 h-6 rounded-full'/>
          <Skeleton className='w-24 h-6 rounded-small'/>
          <Skeleton className='w-24 h-6 rounded-full'/>
        </div>
        <Skeleton className='w-6 h-6 rounded-small'/>
      </CardHeader>
      <CardBody className='gap-2 items-center'>
        <Skeleton className='w-28 h-6 rounded-small'/>
        <Skeleton className='w-56 h-4 rounded-small'/>
      </CardBody>
    </CustomCard>
  )
}
