'use client'
import { CustomButton, CustomButtonProps } from '@/components/elements/CustomButton'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@iconify/react'
import AddSquareIcon from '@iconify-icons/solar/add-square-bold'
import { useAuthStore } from '@/components/pages/auth/authStore'
import { useRouter } from 'next/navigation'
import { ROUTES } from '@/utils/routes'

interface AddFoundProps extends CustomButtonProps {
    symbol: string | undefined
    iconSize?: number
}

export const Addfund = ({ symbol, iconSize, ...props }: AddFoundProps) => {

    const { i18n: { language } } = useTranslation('convert')
    const { isLoggedIn } = useAuthStore()
    const { push } = useRouter()

    return (
        <CustomButton
            size='fitIcon'
            isIconOnly
            color='primary'
            variant='light'
            onPress={!isLoggedIn ? () => push(ROUTES.login) : symbol?.toLowerCase() === 'irt' ? () => push(ROUTES.fiatDeposit(language)) : () => push(ROUTES.deposit(symbol))}
            {...props}
        >
            <Icon icon={AddSquareIcon} width={iconSize || 20} />
        </CustomButton>
    )
}
