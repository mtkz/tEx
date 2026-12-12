import { PageTitle } from '@/components/layouts/PageTitle'
import { ROUTES } from '@/utils/routes'
import React from 'react'
import { FaitWithdrawActionsSection } from './components/FaitWithdrawActionsSection'
import { FiatWithdrawTipSection } from './components/FiatWithdrawTipSection'
import { RecentTransactionHistoryTable } from '../dashboard/components/RecentTransactionHistoryTable'

export const FiatWithdrawPage = () => {
    return (
        <main className='innerPage'>
            <PageTitle title={'common:fiatWithdraw'} link={ROUTES.dashboardOverview} />

            <div className='flex flex-col gap-16'>
                <div className='flex flex-wrap justify-between gap-16'>
                    <FaitWithdrawActionsSection />
                    <FiatWithdrawTipSection />
                </div>
                <RecentTransactionHistoryTable currencyType='Fiat' transactionType='withdrawal' />
            </div>
        </main>
    )
}