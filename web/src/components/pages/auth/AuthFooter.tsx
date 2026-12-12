import React from 'react'
import AuthPageSwitcher, { AuthRouteT } from './AuthPageSwitcher'
import { Divider } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { GoogleSSObtn } from './oAuth/GoogleSSObtn'

interface AuthFooterProps {
    route: AuthRouteT
}

export const AuthFooter = ({ route }: AuthFooterProps) => {

    const { t } = useTranslation('common')

    return (
        <div className='flex flex-col gap-6 w-full mt-6 items-center'>
            <AuthPageSwitcher route={route} />
            <div className='flex items-center gap-3 w-full'>
                <Divider orientation='horizontal'  className='flex-1'/>
                <span>{t('or')}</span>
                <Divider orientation='horizontal'  className='flex-1'/>
            </div>
            <GoogleSSObtn/>
        </div>
    )
}
