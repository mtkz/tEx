import { PageTitle } from '@/components/layouts/PageTitle'
import React from 'react'
import { ROUTES } from '@/utils/routes'
import { PhoneCard } from './PhoneCard'

interface PhonePageProps {
  pageType:string
}

const PhonePage = ({pageType}:PhonePageProps) => {
  return (
    <main className='innerPage flex flex-col items-center justify-center'>
        <PageTitle title={pageType === 'link' ? 'security:linkPhonePageTitle' : 'security:changePhonePageTitle'} link={ROUTES.security}/>
        <PhoneCard/>
    </main>
  )
}

export default PhonePage