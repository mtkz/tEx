import React from 'react'
import { DepositActionsSection } from './component/DepositActionsSection'
import { DepositTipSection } from './component/DepositTipSection'
import { PageTitle } from '@/components/layouts/PageTitle'
import { ROUTES } from '@/utils/routes'
import { RecentTransactionHistoryTable } from '../dashboard/components/RecentTransactionHistoryTable'

export const DepositPage = () => {
  return (
    <main className='innerPage'>
      <PageTitle title={'common:deposit'} link={ROUTES.dashboardOverview} />

      <div className='flex flex-col gap-16'>
        <div className='flex flex-wrap justify-between gap-16'>
          <DepositActionsSection />
          <DepositTipSection />
        </div>
        <RecentTransactionHistoryTable currencyType='Crypto' transactionType='deposit'/>
      </div>
    </main>
  )
}
