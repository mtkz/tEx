import React from 'react'
import { PageTitle } from '@/components/layouts/PageTitle'
import { ROUTES } from '@/utils/routes'
import { WithdrawActionsSection } from './components/WithdrawActionsSection'
import { WithdrawTipSection } from './components/WithdrawTipSection'
import { RecentTransactionHistoryTable } from '../dashboard/components/RecentTransactionHistoryTable'

export const WithdrawPage = () => {
  return (
    <main className='innerPage'>
      <PageTitle title={'common:withdraw'} link={ROUTES.dashboardOverview} />

      <div className='flex flex-col gap-16'>
        <div className='flex flex-wrap justify-between gap-16'>
          <WithdrawActionsSection />
          <WithdrawTipSection />
        </div>
        <RecentTransactionHistoryTable currencyType='Crypto' transactionType='withdrawal' />
      </div>
    </main>
  )
}
