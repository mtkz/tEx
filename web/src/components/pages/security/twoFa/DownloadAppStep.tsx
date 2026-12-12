'use client'
import React from 'react'
import Image from 'next/image'
import { googleAuthenticateIcon } from 'public/assets/images'
import { useTranslation } from 'react-i18next'
import { CustomButton } from '@/components/elements/CustomButton'
import { TWO_FA_STEP, useTwoFaStore } from './useTwoFaStore'
import { ContentTitle } from './ContentTitle'

export const DownloadAppStep = () => {

    const setStep = useTwoFaStore(state => state.setStep)

    const { t } = useTranslation('security')

    return (
        <div className='space-y-8 text-start'>
            <ContentTitle text='downloadAppStep.title' />
            <div className='flex items-center gap-4'>
                <div className='relative w-[160px] h-[160px] rounded-large bg-default-surface'>
                    <Image priority quality={100} src={googleAuthenticateIcon} alt='google Authenticate Icon' fill />
                </div>
                <div className='space-y-6 w-[343px]'>
                    <p className='text-foreground-400'>{t('downloadAppStep.des')}</p>
                    <CustomButton onClick={() => setStep(TWO_FA_STEP.GET_SECRET)} color='primary' fullWidth>{t('common:next')}</CustomButton>
                </div>
            </div>
        </div>
    )
}
