'use client'
import React, { useMemo, useState } from 'react'
import { useUserInfoQuery } from '../../useUserInfoQuery'
import RecordData from '@/components/elements/RecordData'
import { Icon } from '@iconify/react'
import OpenEye from '@iconify-icons/solar/eye-outline'
import CloseEye from '@iconify-icons/solar/eye-closed-outline'
import { cn } from '@/lib/utils'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@heroui/react'
import { formatTimestamp } from '@/utils'

export const BaseUserInfo = () => {
    const { t } = useTranslation('profile')
    const { data: userInfoData, isError, isLoading } = useUserInfoQuery()

    const [isVisible, setIsVisible] = useState(false)

    enum INFO_KEY {
        UID,
        ACCOUNT,
        JOIN_TIME
    }

    const infoList = useMemo(() => [
        {
            id: INFO_KEY.UID,
            title: 'UID:',
            value: userInfoData?.uid
        },
        {
            id: INFO_KEY.ACCOUNT,
            title: undefined,
            value: (
                <div className='flex items-center gap-1'>
                    <span className={cn(!isVisible && 'hidden')}>{userInfoData?.cleanEmail || userInfoData?.cleanPhone}</span>
                    <span className={cn(isVisible && 'hidden')}>{userInfoData?.showEmail || userInfoData?.showPhone}</span>
                    <button onClick={() => setIsVisible(!isVisible)}>
                        <Icon icon={isVisible ? OpenEye : CloseEye} />
                    </button>
                </div>
            )
        },
        {
            id: INFO_KEY.JOIN_TIME,
            title: t('joinDate'),
            value: formatTimestamp(Number(userInfoData?.registerTime))
        },
    ], [userInfoData, isVisible, t])

    if (isError) return null

    return (
        <div className='flex flex-col gap-2 text-content4 items-center smDesktop:[&>*]:justify-center'>
            {isLoading ? (
                <>
                    <Skeleton className="h-6 w-40 rounded-md" />
                    <Skeleton className="h-6 w-48 rounded-md" />
                    <Skeleton className="h-6 w-32 rounded-md" />
                </>
            ) : (
                infoList.map((item) => (
                    <RecordData
                        isActionBox={item.id === INFO_KEY.UID}
                        size='lg'
                        key={item.id}
                        styles={{ base: 'justify-normal', label: 'flex-none' }}
                        label={item.title}
                        value={typeof item.value === 'string' ? item.value : undefined}
                        isSlot={typeof item.value !== 'string'}
                        slot={item.value}
                    />
                ))
            )}
        </div>
    )
}