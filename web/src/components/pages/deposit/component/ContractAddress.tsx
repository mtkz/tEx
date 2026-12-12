import { CustomButton } from '@/components/elements/CustomButton'
import React from 'react'
import { Icon } from '@iconify/react';
import ArrowRightIcon from '@iconify-icons/solar/alt-arrow-right-outline'

type ContractAddressProps = {
    address: string | undefined
}

export const ContractAddress = ({ address }: ContractAddressProps) => {
    const lastFour = address?.slice(-4)

    return (
        <CustomButton variant='light' size='fitIcon' endContent={<Icon icon={ArrowRightIcon} width={16} />} className='gap-2 mt-2'>
            <div className='flex gap-1'>
                <span>Ending with</span>
                <span>{lastFour}</span>
            </div>
        </CustomButton>
    )
}