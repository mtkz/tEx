'use client'
import { ROUTES } from '@/utils/routes'
import Link from 'next/link'
import React from 'react'
import { Trans, useTranslation } from 'react-i18next'

export type AuthRouteT = 'RESET' | 'LOGIN' | 'SIGNUP'

interface AuthPageSwitcherProps {
  route: AuthRouteT
}

const AuthPageSwitcher = ({ route }: AuthPageSwitcherProps) => {
  const { t } = useTranslation('auth')

  const data = {
    LOGIN: {
      key: 'loginSwitch',
      link: 'loginNow',
      href: ROUTES.login,
    },
    SIGNUP: {
      key: 'signUpSwitch',
      link: 'signUpNow',
      href: ROUTES.signUp,
    },
    RESET: {
      key: 'resetSwitch',
      link: 'forgetPass',
      href: ROUTES.resetPass,
    },
  }

  const current = data[route]

  return (
    <div>
      {route === 'RESET' ? (
        <Link
          aria-label={current.key}
          href={current.href}
          className="text-primary underline"
        >
          {t(current.link)}
        </Link>
      ) : (
        <Trans
          t={t}
          i18nKey={current.key}
          values={{
            link: t(current.link),
          }}
          components={{
            actionLink: <Link href={current.href} className="text-primary underline" />,
          }}
        />
      )}
    </div>
  )
}

export default AuthPageSwitcher