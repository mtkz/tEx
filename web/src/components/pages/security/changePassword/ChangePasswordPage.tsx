import { PageTitle } from '@/components/layouts/PageTitle'
import { ROUTES } from '@/utils/routes'
import React from 'react'
import { ChangePasswordCard } from './ChangePasswordCard'

export default function ChangePasswordPage() {
    return (
        <main className='innerPage flex flex-col items-center justify-center'>
            <PageTitle title='security:changeLoginPasswordTitle' link={ROUTES.security} />
            <ChangePasswordCard />
        </main>
    )
}
