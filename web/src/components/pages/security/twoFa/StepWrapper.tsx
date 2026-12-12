'use client'
import React from 'react'
import { StepProgress } from './StepProgress'
import { TWO_FA_STEP, useTwoFaStore } from './useTwoFaStore'
import { useTranslation } from 'react-i18next'

export const StepWrapper = () => {

    const step = useTwoFaStore(state => state.step)

    const {t} = useTranslation('security')

    const STEPS = [
        {
            step: TWO_FA_STEP.DOWNLOAD,
            label: t('downloadApp'),
        },
        {
            step: TWO_FA_STEP.GET_SECRET,
            label: t('enterKey'),
        },
        {
            step: TWO_FA_STEP.VERIFY,
            label: t('common:enable'),
        },
    ]

  return (
    <div className='flex items-center gap-2 justify-between w-[375px] [&>div]:flex-1'>
        {
            STEPS.map((item) => (
                <StepProgress key={item.step} step={item.step+1} label={item.label} isCurrent={item.step === step} isPassed={item.step < step}/>
            ))
        }
    </div>
  )
}
