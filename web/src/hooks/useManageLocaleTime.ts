'use client'
import { ROUTES } from '@/utils/routes'
import Cookies from 'js-cookie'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

enum TIMELOCALES {
    En = 'en-US',
    Fa = 'fa-IR-u-ca-persian'
}

export const useManageLocaleTime = () => {

    const [timeLocale, setTimeLocale] = useState(TIMELOCALES.En)

    const ForceFaRoutes = [ROUTES.identityVerification]

    const currentLocale = Cookies.get('NEXT_LOCALE') || 'en'

    const pathname = usePathname()

    const checkPathname = useCallback(() => {
        return ForceFaRoutes.find((route) => pathname.includes(route))
    }, [pathname])

    useEffect(() => {
        const isFa = checkPathname() || currentLocale === 'fa'
        setTimeLocale(isFa ? TIMELOCALES.Fa : TIMELOCALES.En)
    }, [currentLocale, checkPathname])

    return timeLocale
}
