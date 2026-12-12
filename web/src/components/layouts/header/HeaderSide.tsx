'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { DownloadTooltip } from '@/components/layouts/header/components/DownloadTooltip'
import LanguageSwitcher from '@/components/layouts/header/components/LanguageSwitcher'
import { useAuthStore } from '@/components/pages/auth/authStore'
import { ROUTES } from '@/utils/routes'
import { Divider, NavbarContent, NavbarItem } from '@heroui/react'
import Link from 'next/link'
import React, { useCallback } from 'react'
// import FiatCurrencySwitcher from './components/currencySwitcher/FiatCurrencySwitcher'
import { ThemeSwitcher } from './components/ThemeSwitcher'
// import { NotificationNav } from './components/NotificationNav'
import { DepositNav } from './components/transationNav/DepositNav'
import { OrdersNav } from './components/OrdersNav'
import { WalletsNav } from './components/WalletsNav'
import { ProfileNav } from './components/ProfileNav'
import { useTranslation } from 'react-i18next'

export const HeaderSide = () => {

    const token = useAuthStore(state => state.token)

    const { t } = useTranslation()

    const renderUserAction = useCallback(() => {
        if (!token) {
            return (
                <>
                    <NavbarItem>
                        <CustomButton size='md' as={Link} href={ROUTES.signUp} color="primary">
                            {t('auth:signUp')}
                        </CustomButton>
                    </NavbarItem >
                    <NavbarItem>
                        <CustomButton size='md' as={Link} href={ROUTES.login} variant="bordered">
                            {t('auth:login')}
                        </CustomButton>
                    </NavbarItem>
                </>
            )
        }
        return (
            <>
                <NavbarItem>
                    <ProfileNav />
                </NavbarItem>
                <NavbarItem>
                    <DepositNav />
                </NavbarItem>
                <NavbarItem>
                    <OrdersNav />
                </NavbarItem>
                <NavbarItem>
                    <WalletsNav />
                </NavbarItem>
            </>
        )
    }, [token])

    return (
        <NavbarContent justify="end" className="hidden smDesktop:flex [&>li]:flex">

            {/* Render User Action */}
            {renderUserAction()}

            <Divider orientation='vertical' className='h-1/2' />
            {/* {
                token &&
                <NavbarItem>
                    <NotificationNav />
                </NavbarItem>
            } */}
            <NavbarItem>
                <LanguageSwitcher />
            </NavbarItem>
            {/* <NavbarItem>
                <FiatCurrencySwitcher />
            </NavbarItem> */}
            <NavbarItem>
                <DownloadTooltip />
            </NavbarItem>
            <NavbarItem>
                <ThemeSwitcher />
            </NavbarItem>
        </NavbarContent>
    )
}
