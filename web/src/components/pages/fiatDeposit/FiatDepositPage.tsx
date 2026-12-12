import React from 'react'
import { PageTitle } from '@/components/layouts/PageTitle'
import { ROUTES } from '@/utils/routes'
import { FiatDepositTabs } from './components/FiatDepositTabs'
import { RecentTransactionHistoryTable } from '../dashboard/components/RecentTransactionHistoryTable'

export const FiatDepositPage = () => {
  return (
    <main className='innerPage'>
      <PageTitle title={'dashboard:fiatDeposit'} link={ROUTES.dashboardOverview} />

      <div className='flex flex-col gap-16'>
        <div className='flex flex-col gap-6'>
          <FiatDepositTabs/>
        </div>
        <RecentTransactionHistoryTable currencyType='Fiat' transactionType='deposit'/>
      </div>
    </main>
  )
}