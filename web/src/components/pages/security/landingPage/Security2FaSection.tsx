'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import React from 'react'
import { SecurityCardWrapper } from './SecurityCardWrapper'
import { useUserInfoStore } from '../store/userInfoStore'
import { useTranslation } from 'react-i18next'
import { CustomButton } from '@/components/elements/CustomButton'
import { Icon } from "@iconify/react"
import EmailIcon from '@iconify-icons/solar/letter-outline'
import MobileIcon from '@iconify-icons/solar/iphone-outline'
import { googleAuthenticateIcon } from 'public/assets/images'
import Image from 'next/image'
import Link from 'next/link'
import { ROUTES } from '@/utils/routes'

enum SECURITY_ITEMS {
    Email,
    Mobile,
    TwoFA
}

export const Security2FaSection = () => {

    const { t } = useTranslation('user')

    const { emailEnabled, mobileEnabled, twoFaEnabled, showEmail, showPhone } = useUserInfoStore()

    const securityItems = [
        {
            key: SECURITY_ITEMS.Email,
            label: t('emailVerification.label'),
            icon: <Icon icon={EmailIcon} width={24}/>,
            description: t('emailVerification.des'),
            value: {
                value: showEmail,
                status: emailEnabled
            },
            action: <CustomButton as={Link} href={ROUTES.email(emailEnabled ? 'change' : 'link')} variant='bordered'>{emailEnabled ? t('change') : t('enable')}</CustomButton>
        },
        {
            key: SECURITY_ITEMS.Mobile,
            label: t('mobileVerification.label'),
            icon: <Icon icon={MobileIcon} width={24}/>,
            description: t('mobileVerification.des'),
            value: {
                value: showPhone,
                status: mobileEnabled
            },
            action: <CustomButton as={Link} href={ROUTES.phone(mobileEnabled ? 'change' : 'link')} variant='bordered'>{mobileEnabled ? t('change') : t('enable')}</CustomButton>
        },
        {
            key: SECURITY_ITEMS.TwoFA,
            label: t('twoFaVerification.label'),
            icon: <Image src={googleAuthenticateIcon} alt='icon' width={24} height={24}/>,
            description: t('twoFaVerification.des'),
            value: {
                status: twoFaEnabled
            },
            action: (
                <div className='flex gap-2 justify-end'>
                    {twoFaEnabled && <CustomButton as={Link} href={ROUTES.unbind2fa} color='danger' variant='bordered'>{t('unbind')}</CustomButton>}
                    <CustomButton as={Link} href={twoFaEnabled ? ROUTES.change2fa : ROUTES.link2fa} variant='bordered'>{twoFaEnabled ? t('change') : t('enable')}</CustomButton>
                </div>
            )
        }
    ]

    return (
        <div className='flex flex-col gap-2'>
            <h2 className='text-2xl-semibold'>{t('2fa')}</h2>
            <CustomCard className='py-8 px-6 flex flex-col divide-y-1 divide-divider [&>div]:py-4 first:[&>div]:pt-0 last:[&>div]:pb-0'>
                {
                    securityItems.map((item) => (
                        <SecurityCardWrapper key={item.key} label={item.label} icon={item.icon} description={item.description} value={item.value} action={item.action} />
                    ))
                }
            </CustomCard>
        </div>
    )
}
