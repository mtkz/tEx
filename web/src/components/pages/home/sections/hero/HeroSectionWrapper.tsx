'use client'

import useGetUserInfoQuery from '@/queries/user/useGetUserInfoQuery'
import React, { useCallback } from 'react'
import { HeroAccountView } from './components/HeroAccountView'
import { HeroVerifyView } from './components/HeroVerifyView'
import { HeroGuestView } from './components/HeroGuestView'
import { useAuthStore } from '@/components/pages/auth/authStore'

export const HeroSectionWrapper = () => {

    const { isLoggedIn } = useAuthStore()

    const { data: userInfo } = useGetUserInfoQuery({ options: { enabled: isLoggedIn } })

    const renderedHero = useCallback(() => {
        if (userInfo?.isVerified && isLoggedIn) {
            return <HeroAccountView />
        }
        if (userInfo?.registerTime && isLoggedIn) {
            return <HeroVerifyView />
        }
        return <HeroGuestView />
    }, [userInfo, isLoggedIn])

    return (
        <section className='py-12'>
            {renderedHero()}
        </section>
    )
}
