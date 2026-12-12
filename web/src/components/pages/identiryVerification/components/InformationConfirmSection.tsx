'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { CustomCard } from '@/components/elements/CustomCard'
import { addToast, CardBody, CardFooter, CardHeader, cn, Skeleton } from '@heroui/react'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { BirthdayField } from './BirthdayField'
import { NationalIdField } from './NationalIdField'
import { useFormContext } from 'react-hook-form'
import { IdentityVerificationSchemaT } from '../schema/identityVerificationSchema'
import { useIdentityVerificationStore } from '../hooks/useIdentityVerificationStore'
import { Icon } from '@iconify/react'
import VerifiedCheckIcon from '@iconify-icons/solar/verified-check-bold'
import useKycInfoMutation from '../hooks/useKycInfoMutation'
import { useQueryClient } from '@tanstack/react-query'
import { convertCalendarDate } from '@/utils/convertCalendarDate'

export const InformationConfirmSection = () => {

    const { t } = useTranslation('user')

    const { userInfoData: { serverMobileStatus, serverNationalId, serverBirthday }, isLoading } = useIdentityVerificationStore()
    const isVerified = serverNationalId && serverBirthday

    const { handleSubmit } = useFormContext<IdentityVerificationSchemaT>()

    const queryClient = useQueryClient()

    const { mutate, isPending } = useKycInfoMutation()

    function submitHandler(formData: IdentityVerificationSchemaT) {
        mutate(
            {
                birthday: convertCalendarDate('gregorianToJalali', formData.birthday) || '',
                nationalId: formData.nationalId || ''
            },
            {
                onSuccess: () => {
                    queryClient.invalidateQueries({ queryKey: ['userInfoV2'] })
                    addToast({
                        title: t('identityVerifiedMsg'),
                        color: 'success'
                    })
                },
                onError: (error) => {
                    addToast({
                        title: error.message,
                        color: 'danger'
                    })
                }
            }
        )
    }

    return (
        <form onSubmit={handleSubmit(submitHandler)}>
            <CustomCard className='py-8 px-6 gap-6'>
                <CardHeader className='p-0 text-xl-semibold capitalize'>
                    {t('identityInformation')}
                </CardHeader>
                <CardBody className='p-0 gap-6'>
                    {
                        isLoading
                            ?
                            <>
                                <Skeleton className='w-full h-14 rounded-small' />
                                <Skeleton className='w-full h-14 rounded-small' />
                            </>
                            :
                            <>
                                <BirthdayField isDisabled={!serverMobileStatus || !!isVerified} />
                                <NationalIdField isDisabled={!serverMobileStatus || !!isVerified} />
                            </>
                    }
                </CardBody>
                {
                    serverMobileStatus
                    &&
                    <CardFooter className='p-0'>
                        <CustomButton
                            color={isVerified ? 'success' : 'primary'}
                            className={cn(!isVerified && 'w-32', 'gap-2')}
                            startContent={isVerified && <Icon icon={VerifiedCheckIcon} width={20} className='flex-shrink-0' />}
                            type={isVerified ? undefined : 'submit'}
                            as={isVerified ? 'div' : 'button'}
                            role={isVerified ? 'div' : 'button'}
                            data-hover={isVerified ? false : undefined}
                            disableAnimation={!!isVerified}
                            isLoading={isPending}
                            isDisabled={isPending}
                        >
                            {isVerified ? t('common:confirmed') : t('common:confirm')}
                        </CustomButton>
                    </CardFooter>
                }
            </CustomCard>
        </form>
    )
}
