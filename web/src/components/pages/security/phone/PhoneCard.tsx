'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import { useParams } from 'next/navigation'
import React from 'react'
import { ChangePhoneFrom } from './Forms/ChangePhoneFrom'
import { LinkPhoneFrom } from './Forms/LinkPhoneFrom'

export const PhoneCard = () => {

    const {type} = useParams()

    function cardBodyRedner() {
        switch(type) {
            case 'link':
                return <LinkPhoneFrom/>
            case 'change':
                return <ChangePhoneFrom/>
            default:
                return <LinkPhoneFrom/>
        }
    }

  return (
    <CustomCard className='p-10 w-[423px] [&>*]:w-full'>
        {cardBodyRedner()}
    </CustomCard>
  )
}
