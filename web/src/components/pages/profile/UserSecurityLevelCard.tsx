'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import React from 'react'
import 'react-circular-progressbar/dist/styles.css'
import { SecurityLevelProgressBar } from './SecurityLevelProgressBar'
import { UseQueryResult } from '@tanstack/react-query'
import { UserInfoResponseT } from '@/queries/user/useGetUserInfoQuery'
import { useTranslation } from 'react-i18next'
import { CustomButton } from '@/components/elements/CustomButton'
import Link from 'next/link'
import { ROUTES } from '@/utils/routes'
import 'react-circular-progressbar/dist/styles.css'; // react-circular-progressbar global CSS

interface UserSecurityLevelCardProps {
    getUserInfoQuery: UseQueryResult<UserInfoResponseT, Error>
}

export default function UserSecurityLevelCard({ getUserInfoQuery }: UserSecurityLevelCardProps) {
    const { t } = useTranslation('user')
    const { data: userInfoData, isLoading: isUserLoading, isError } = getUserInfoQuery

    let level: 'default' | 'low' | 'mid' | 'high' = 'default'
    let missingMethods: string[] = []

    if (!isUserLoading && !isError && userInfoData) {
        const { emailEnabled, mobileEnabled, twoFaEnabled } = userInfoData
        const enabledCount = [emailEnabled, mobileEnabled, twoFaEnabled].filter(Boolean).length

        if (enabledCount === 3) level = 'high'
        else if (enabledCount === 2) level = 'mid'
        else if (enabledCount === 1) level = 'low'
        else level = 'default'

        // Determine which methods are NOT enabled
        missingMethods = []
        if (!emailEnabled) missingMethods.push('email')
        if (!mobileEnabled) missingMethods.push('mobile')
        if (!twoFaEnabled) missingMethods.push('2fa')
    }

    return (
        <CustomCard className="py-8 px-6 flex-row items-center" fullWidth>
            <div className='flex items-center gap-3 flex-1 ltr:pr-8 rtl:pl-8'>
                <SecurityLevelProgressBar level={level} />
                <div className='flex flex-col gap-1'>
                    <span className='font-semibold'>{t('securityLevel')}</span>
                    <span className='text-sm text-foreground-400'>
                        {t(`securityMsgs.${level}`, { missing1: t(`auth:${missingMethods[0]}`), missing2: t(`auth:${missingMethods[1]}`) })}
                    </span>
                </div>
            </div>
            {
                !!missingMethods.length
                &&
                <CustomButton color='primary' as={Link} href={missingMethods[0] === 'email' ? ROUTES.email('link') : missingMethods[0] === 'mobile' ? ROUTES.phone('link') : ROUTES.link2fa}>
                    {t('verifyNow')}
                </CustomButton>
            }
        </CustomCard>
    )
}
