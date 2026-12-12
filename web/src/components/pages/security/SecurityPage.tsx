'use client'
import React, { useEffect } from 'react'
import { useUserInfoStore } from './store/userInfoStore'
import UserSecurityLevelCard from '../profile/UserSecurityLevelCard'
import useGetUserInfoQuery from '@/queries/user/useGetUserInfoQuery'
import { Security2FaSection } from './landingPage/Security2FaSection'
import { SecurityAdvanceSetSection } from './landingPage/SecurityAdvanceSetSection'

export const SecurityPage = () => {

    const getUserInfoQuery = useGetUserInfoQuery()
    const { data, isLoading } = getUserInfoQuery

    const {
        setEmailStatus,
        setMobileStatus,
        setTwoFaStatus,
        setEmailValue,
        setMobileValue,
        setIsLoading
    } = useUserInfoStore()

    useEffect(() => {
        if (!data) return
        setEmailStatus(data.emailEnabled)
        setMobileStatus(data.mobileEnabled)
        setTwoFaStatus(data.twoFaEnabled)
        setEmailValue(data.showEmail)
        setMobileValue(data.showMobile)
        setIsLoading(isLoading)
    }, [data])

    return (
        <main className='parentPage'>
            <div className='flex flex-col gap-8 w-full'>
                <UserSecurityLevelCard getUserInfoQuery={getUserInfoQuery} />
                <Security2FaSection />
                <SecurityAdvanceSetSection/>
            </div>
        </main>
    )
}
