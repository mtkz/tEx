import { GeneralHeader } from '@/components/layouts'
import { ProfileNavbar } from '@/components/pages/profile/layout/ProfileNavbar'
import React from 'react'

export default function UserLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <GeneralHeader />
            <div className='protected-page-layout'>
                <ProfileNavbar />
                {children}
            </div>
        </>
    )
}