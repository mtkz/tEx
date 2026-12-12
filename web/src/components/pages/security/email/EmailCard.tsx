'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import { useParams } from 'next/navigation'
import React from 'react'
import { LinkEmailFrom } from './Forms/LinkEmailFrom'
import { ChangeEmailFrom } from './Forms/ChangeEmailFrom'

export const EmailCard = () => {

    const {type} = useParams()

    function cardBodyRedner() {
        switch(type) {
            case 'link':
                return <LinkEmailFrom/>
            case 'change':
                return <ChangeEmailFrom/>
            default:
                return <LinkEmailFrom/>
        }
    }

  return (
    <CustomCard className='p-10 w-[423px] [&>*]:w-full'>
        {cardBodyRedner()}
    </CustomCard>
  )
}
