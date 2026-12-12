import React from 'react'
import { CardListWrapper } from './components/CardListWrapper'
import { PageTitle } from '@/components/layouts/PageTitle'

export const BankInformationPage = () => {
  return (
    <div className='parentPage text-start w-[600px] mx-auto'>
      <PageTitle title='user:bankInformation' isOnlyTitle/>
      <CardListWrapper />
    </div>
  )
}
