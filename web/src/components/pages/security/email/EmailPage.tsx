import { PageTitle } from '@/components/layouts/PageTitle'
import React from 'react'
import { EmailCard } from './EmailCard'
import { ROUTES } from '@/utils/routes'

interface EmailPageProps {
  pageType:string
}

const EmailPage = ({pageType}:EmailPageProps) => {
  return (
    <main className='innerPage flex flex-col items-center justify-center'>
        <PageTitle title={pageType === 'link' ? 'security:linkEmailPageTitle' : 'security:changeEmailPageTitle'} link={ROUTES.security}/>
        <EmailCard/>
    </main>
  )
}

export default EmailPage