'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import RecordData from '@/components/elements/RecordData'
import { CardBody, CardHeader, Chip, Skeleton } from '@heroui/react'
import { Icon } from '@iconify/react'
import editIcon from '@iconify-icons/solar/pen-2-outline'
import AddIcon from '@iconify-icons/solar/add-square-outline'
import OpenEye from '@iconify-icons/solar/eye-outline'
import CloseEye from '@iconify-icons/solar/eye-closed-outline'
import ArrowIcon from '@iconify-icons/solar/alt-arrow-right-outline'
import DangerIcon from '@iconify-icons/solar/danger-bold'
import VerifyIcon from '@iconify-icons/solar/verified-check-bold'
import React, { useState } from 'react'
import Link from 'next/link'
import { ROUTES } from '@/utils/routes'
import { cn } from '@/lib/utils'
import { useTranslation } from 'react-i18next'
import { CustomCard } from '@/components/elements/CustomCard'
import { UserInfoResponseT } from '@/queries/user/useGetUserInfoQuery'
import { formatTimestamp } from '@/utils'
import { EditProfilePhoto } from './edit/avatar/EditProfilePhoto'
import { UseQueryResult } from '@tanstack/react-query'

const ARRAY_LENGTH = 5

interface UserInfoCardProps {
    getUserInfoQuery: UseQueryResult<UserInfoResponseT, Error>
}

export const UserInfoCard: React.FC<UserInfoCardProps> = ({ getUserInfoQuery }) => {
    const { data: userInfoData, isLoading: isUserLoading } = getUserInfoQuery

    const { t } = useTranslation('common')

    const [visible, setVisible] = useState({ email: false, mobile: false })
    const toggleVisibility = (type: 'email' | 'mobile') => {
        setVisible(prev => ({ ...prev, [type]: !prev[type] }))
    }
    const renderAccount = (type: 'email' | 'mobile') => {
        const isVisible = visible[type]
        const isEmail = type === 'email'

        const value = isEmail ? userInfoData?.email : userInfoData?.mobile
        const maskedValue = isEmail ? userInfoData?.showEmail : userInfoData?.showMobile
        const enabled = isEmail ? userInfoData?.emailEnabled : userInfoData?.mobileEnabled

        // Fallback display
        const displayValue = value || '- -'
        const displayMasked = maskedValue || '- -'

        return (
            <div className="flex items-center gap-1">
                {/* Actual value */}
                <span className={cn(!isVisible && 'hidden')}>
                    {displayValue}
                </span>

                {/* Masked value */}
                <span className={cn(isVisible && 'hidden')}>
                    {displayMasked}
                </span>

                {/* Toggle button (only if enabled) */}
                {enabled && (
                    <button
                        type="button"
                        onClick={() => toggleVisibility(type)}
                        aria-label={isVisible ? 'Hide account info' : 'Show account info'}
                        className="p-1 hover:opacity-80 transition-opacity"
                    >
                        <Icon icon={isVisible ? OpenEye : CloseEye} />
                    </button>
                )}
            </div>
        )
    }

    return (
        <CustomCard className='py-8 px-6 gap-6'>
            <CardHeader className='flex justify-between items-center flex-row p-0'>
                <div className='flex items-center gap-3'>
                    <div className='relative w-14 h-14 rounded-full'>
                        {isUserLoading ? (
                            <Skeleton className='w-full h-full rounded-full' />
                        ) : (
                            <EditProfilePhoto />
                        )}
                    </div>
                    <div className='flex flex-col gap-2 items-start'>
                        <div className='flex items-center gap-3'>
                            {isUserLoading ? (
                                <>
                                    <Skeleton className='h-6 w-40 rounded-medium' />
                                    <Skeleton className='h-6 w-32 rounded-full' />
                                </>
                            ) : (
                                <>
                                    <span className='text-2xl-semibold capitalize'>
                                        {userInfoData?.isVerified ? `${userInfoData?.firstName} ${userInfoData?.lastName}` : '- - - -'}
                                    </span>
                                    <CustomButton role={!userInfoData?.isVerified ? 'button' : 'div'} radius='full' variant='light' size='fitIcon' as={!userInfoData?.isVerified ? Link : 'div'} href={!userInfoData?.isVerified ? ROUTES.identityVerification : undefined} className='flex items-center'>
                                        <Chip variant='faded' size='lg' color={userInfoData?.isVerified ? 'success' : 'warning'} startContent={<Icon icon={userInfoData?.isVerified ? VerifyIcon : DangerIcon} />}>{userInfoData?.isVerified ? t('user:verified') : t('user:unverified')}</Chip>
                                        {!userInfoData?.isVerified && <Icon icon={ArrowIcon} width={24} className='text-foreground-400 rtl:rotate-180' />}
                                    </CustomButton>
                                </>
                            )}
                        </div>
                        <div className='flex gap-4 [&>div]:w-fit'>
                            {isUserLoading ? (
                                <Skeleton className='h-8 !w-16 rounded-medium' />
                            ) : (
                                <RecordData isActionBox label='UID:' value={userInfoData?.uid || '--'} styles={{ innerWrapper: 'gap-0' }} />
                            )}
                        </div>
                    </div>
                </div>

            </CardHeader>
            <CardBody className='gap-4 p-0 divide-y-1 divide-divider'>
                {
                    isUserLoading
                        ?
                        Array.from({ length: ARRAY_LENGTH }).map((_, index) => (
                            <div key={index + 1} className={cn('flex flex-col gap-1 pt-4', index === 0 && 'pt-0')}>
                                <Skeleton className='h-5 w-14 rounded-small' />
                                <Skeleton className='h-6 w-28 rounded-small' />
                            </div>
                        ))
                        :
                        <>
                            <div className='flex items-center justify-between'>
                                <RecordData orientation='col' styles={{ valueWrapper: 'h-8 items-center flex', label: 'flex-none' }} label={t('auth:email')} isSlot slot={renderAccount('email')} />
                                <CustomButton as={Link} href={ROUTES.email(userInfoData?.emailEnabled ? 'change' : 'link')} isIconOnly className='bg-default-surface' size='sm'>
                                    <Icon icon={userInfoData?.emailEnabled ? editIcon : AddIcon} width={24} />
                                </CustomButton>
                            </div>
                            <div className='flex items-center justify-between pt-4'>
                                <RecordData orientation='col' styles={{ valueWrapper: 'h-8 items-center flex', label: 'flex-none' }} label={t('auth:mobile')} isSlot slot={renderAccount('mobile')} />
                                <CustomButton as={Link} href={ROUTES.phone(userInfoData?.mobileEnabled ? 'change' : 'link')} isIconOnly className='bg-default-surface' size='sm'>
                                    <Icon icon={userInfoData?.mobileEnabled ? editIcon : AddIcon} width={24} />
                                </CustomButton>
                            </div>
                            <RecordData orientation='col' styles={{ valueWrapper: 'h-8 items-center flex', label: 'flex-none', base: 'pt-4' }} label={t('user:nationalIDNo')} value={userInfoData?.nationalId} />
                            <RecordData orientation='col' styles={{ valueWrapper: 'h-8 items-center flex', label: 'flex-none', base: 'pt-4' }} label={t('user:birthday')} value={userInfoData?.birthDate} />
                            <RecordData orientation='col' styles={{ valueWrapper: 'h-8 items-center flex', label: 'flex-none', base: 'pt-4' }} label={t('user:joinDate')} value={formatTimestamp(Number(userInfoData?.registerTime))} />
                        </>
                }
            </CardBody>
        </CustomCard>
    )
}