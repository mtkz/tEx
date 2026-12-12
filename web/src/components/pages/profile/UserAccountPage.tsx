"use client"
import React from 'react'
import { UserInfoCard } from './UserInfoCard'
import { UserAssetsCard } from './UserAssetsCard'
import UserSecurityLevelCard from './UserSecurityLevelCard'
import useGetUserInfoQuery from '@/queries/user/useGetUserInfoQuery'
import { ReferralCardSection } from './ReferralCardSection'

export const UserAccountPage = () => {

  const getUserInfoQuery = useGetUserInfoQuery()

  return (
    <div className='parentPage grid grid-cols-10 gap-4 smDesktop:[&>*]:col-span-5 [&>*]:col-span-full pb-16'>
      <UserInfoCard getUserInfoQuery={getUserInfoQuery}/>
      <div className='flex flex-col gap-4'>
        <UserAssetsCard />
        <UserSecurityLevelCard getUserInfoQuery={getUserInfoQuery}/>
        <ReferralCardSection/>
      </div>
    </div>
  )
}
