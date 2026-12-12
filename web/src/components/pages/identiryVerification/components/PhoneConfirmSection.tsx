'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import { CardBody, CardFooter, CardHeader, Skeleton } from '@heroui/react'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { MobileInput } from '../../auth/MobileInput'
import { CustomButton } from '@/components/elements/CustomButton'
import { Icon } from '@iconify/react'
import Pen2Icon from '@iconify-icons/solar/pen-2-outline'
import VerifiedCheckIcon from '@iconify-icons/solar/verified-check-bold'
import { useFormContext } from 'react-hook-form'
import { IdentityVerificationSchemaT } from '../schema/identityVerificationSchema'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { ROUTES } from '@/utils/routes'
import { useIdentityVerificationStore } from '../hooks/useIdentityVerificationStore'

export const PhoneConfirmSection = () => {

    const { t } = useTranslation('user')

    const { userInfoData: { serverMobileStatus }, isLoading } = useIdentityVerificationStore()
    const { watch } = useFormContext<IdentityVerificationSchemaT>()

    const phoneNumber = watch('mobile')

    return (
        <CustomCard className='py-8 px-6 gap-6'>
            <CardHeader className='p-0 text-xl-semibold'>
                {t('confirmPhoneNumber')}
            </CardHeader>
            <CardBody className='p-0'>
                {
                    isLoading
                        ?
                        <Skeleton className='w-full h-14 rounded-small' />
                        :
                        <MobileInput
                            isDisabled={!!serverMobileStatus}
                            classNames={{ innerWrapper: serverMobileStatus && '[&_#clearInputButton]:hidden' }}
                            description={t('phoneMatchNationalId')}
                        />
                }
            </CardBody>
            <CardFooter className='flex items-center gap-2 p-0 w-[200px]'>
                {
                    isLoading
                        ?
                        <>
                            <Skeleton className='w-32 h-12 rounded-small' />
                            <Skeleton className='w-16 h-12 rounded-small' />
                        </>
                        :
                        <>
                            <CustomButton
                                as={serverMobileStatus ? 'div' : Link}
                                href={serverMobileStatus ? undefined : ROUTES.phone('link') + `?phone=${phoneNumber}`}
                                role={serverMobileStatus ? 'div' : 'button'}
                                data-hover={serverMobileStatus ? false : undefined}
                                disableAnimation={serverMobileStatus}
                                color={serverMobileStatus ? 'success' : 'primary'}
                                className={cn(!serverMobileStatus && 'w-32', 'gap-2')}
                                startContent={serverMobileStatus && <Icon icon={VerifiedCheckIcon} width={20} className='flex-shrink-0' />}
                            >
                                {serverMobileStatus ? t('common:confirmed') : t('common:confirm')}
                            </CustomButton>
                            {
                                serverMobileStatus
                                &&
                                <CustomButton as={Link} href={ROUTES.phone('change')} size='sm' variant='light'>
                                    <Icon icon={Pen2Icon} width={24} />
                                </CustomButton>
                            }
                        </>
                }
            </CardFooter>
        </CustomCard>
    )
}
