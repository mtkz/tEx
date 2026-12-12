import { CustomCard } from '@/components/elements/CustomCard'
import React from 'react'
import EstimatedBalance from '../dashboard/overview/components/EstimatedBalance'
import { DepositNav } from '@/components/layouts/header/components/transationNav/DepositNav'
import { WithdrawalNav } from '@/components/layouts/header/components/transationNav/WithdrawalNav'

export const UserAssetsCard = () => {

    return (
        <CustomCard className='py-8 px-6 gap-6'>
            <EstimatedBalance />
            <div className='flex gap-4 [&>*]:flex-1'>
                <DepositNav/>
                <WithdrawalNav/>
            </div>
        </CustomCard>
    )
}
