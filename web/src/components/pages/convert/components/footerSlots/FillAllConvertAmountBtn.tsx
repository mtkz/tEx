'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { useAuthStore } from '@/components/pages/auth/authStore'
import { ROUTES } from '@/utils/routes'
import { useRouter } from 'next/navigation'
import React from 'react'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

interface FillAllConvertAmountBtnProps {
    available: string | number | undefined
}

export const FillAllConvertAmountBtn = ({ available }: FillAllConvertAmountBtnProps) => {

    const { isLoggedIn } = useAuthStore()
    const { setValue } = useFormContext()

    const { t } = useTranslation()

    const { push } = useRouter()

    return (
        <CustomButton
            variant='faded'
            size='md'
            color='primary'
            className='bg-primary/20'
            onPress={!isLoggedIn ? () => push(ROUTES.login) : () => setValue('consumeAmount', available)}

        >
            {t('withdraw:all')}
        </CustomButton>
    )
}
