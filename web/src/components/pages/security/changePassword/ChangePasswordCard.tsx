'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import React from 'react'
import { CheckPasswordForm } from './forms/CheckPasswordForm'
import { Alert } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { VerifyPasswordChangeForm } from './forms/VerifyPasswordChangeForm'
import { CHANGE_PASS_STEPS, useChangePasswordStore } from './hooks/useChangePasswordStore'

export const ChangePasswordCard = () => {

    const {t} = useTranslation('security')

    const step = useChangePasswordStore(state => state.step)

    function cardBodyRedner() {
        switch(step) {
            case CHANGE_PASS_STEPS.Check:
                return <CheckPasswordForm/>
            case CHANGE_PASS_STEPS.Verify:
                return <VerifyPasswordChangeForm/>
            default:
                return <CheckPasswordForm/>
        }
    }

  return (
    <CustomCard className='p-10 w-[423px] [&>*]:w-full space-y-8'>
        <Alert color='warning' classNames={{base:'items-center'}} variant='faded' description={t('changeLoginPasswordAlert')}/>
        {cardBodyRedner()}
    </CustomCard>
  )
}
