'use client'
import React, { useEffect } from 'react'
import { PhoneConfirmSection } from './PhoneConfirmSection'
import { FormProvider, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { identityVerificationSchema } from '../schema/identityVerificationSchema'
import { InformationConfirmSection } from './InformationConfirmSection'
import useGetUserInfoQuery from '@/queries/user/useGetUserInfoQuery'
import { IDENTITY_STEPS, useIdentityVerificationStore } from '../hooks/useIdentityVerificationStore'
import { convertCalendarDate } from '@/utils/convertCalendarDate'

export const IdentityVerificationActionSection = () => {

    const { data, isPending } = useGetUserInfoQuery()

    const {setStep, setUserInfoData, setIsLoading} = useIdentityVerificationStore()

    const methods = useForm({
        resolver: yupResolver(identityVerificationSchema)
    })

    const { reset } = methods

    useEffect(() => {
        setIsLoading(isPending)
        if (data) {
            reset({
                mobile: data.mobileEnabled ? data.mobile?.slice(3) : '',
                birthday: convertCalendarDate('jalaliToGregorian', data.birthDate),
                nationalId: data.nationalId || ''
            })
            setUserInfoData({
                serverMobileStatus: data.mobileEnabled,
                serverBirthday: data.birthDate,
                serverNationalId: data.nationalId
            })
            setStep(data.isVerified ? IDENTITY_STEPS.Verified : data.mobile ? IDENTITY_STEPS.InfoConfirm : IDENTITY_STEPS.MobileConfirm)
        }
    }, [data, reset, setUserInfoData, isPending])

    return (
        <FormProvider {...methods}>
            <div className='flex flex-col gap-4'>
                <PhoneConfirmSection />
                <InformationConfirmSection />
            </div>
        </FormProvider>
    )
}
