'use client'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { StepProgress } from '../../security/twoFa/StepProgress'
import { IDENTITY_STEPS, useIdentityVerificationStore } from '../hooks/useIdentityVerificationStore'
import { CustomCard } from '@/components/elements/CustomCard'
import { Skeleton } from '@heroui/react'

export const StepWrapper = () => {

    const { step, isLoading } = useIdentityVerificationStore()

    const { t } = useTranslation('user')

    const STEPS = [
        {
            step: IDENTITY_STEPS.MobileConfirm,
            label: t('identiryVerificationSteps.step-1'),
        },
        {
            step: IDENTITY_STEPS.InfoConfirm,
            label: t('identiryVerificationSteps.step-2'),
        },
        {
            step: IDENTITY_STEPS.Verified,
            label: t('identiryVerificationSteps.step-3'),
        },
    ]

    return (
        <CustomCard className='flex flex-col items-center gap-12 p-8 [&>div]:flex-1 w-fit h-fit'>
            {STEPS.map((item) => (
                isLoading ? (
                    <div key={item.step} className='flex flex-col items-center gap-2 w-[80px] !basis-[76px]'>
                        <Skeleton className='w-12 h-12 rounded-full' />
                        <Skeleton className='w-full h-4 rounded-small' />
                    </div>
                ) : (
                    <StepProgress
                        key={item.step}
                        step={item.step.split('-')[1]}
                        label={item.label}
                        isCurrent={item.step !== IDENTITY_STEPS.Verified && item.step === step}
                        isPassed={step === IDENTITY_STEPS.Verified || item.step < step}
                    />
                )
            ))}
        </CustomCard>
    )
}