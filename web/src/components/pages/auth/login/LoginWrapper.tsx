'use client'
import React, { useEffect } from 'react'
import LoginForm from './LoginForm'
import { LoginPassFrom } from './LoginPassFrom'
import { useLoginStore } from './useLoginStore'
import { LoginVerificationFrom } from './LoginVerificationFrom'
import { usePathname } from 'next/navigation'

export const LoginWrapper = () => {

    const pathname = usePathname()
    const { step, loginMethod, trackID, reset } = useLoginStore()

    // Remove locale prefix → normalize segments
    const normalize = (path: string) => {
        const parts = path.split('/').filter(Boolean)
        if (parts[0] && parts[0].length === 2) {
            parts.shift() // remove locale
        }
        return '/' + parts.join('/')
    }

    const normalizedPath = normalize(pathname)

    useEffect(() => {
        return () => {
            const nextPath = normalize(window.location.pathname)

            // Only reset when leaving login page
            if (normalizedPath === '/login' && nextPath !== '/login') {
                reset()
            }
        }
    }, [normalizedPath, reset])

switch (step) {
    case 1:
        return <LoginForm />
    case 2:
        return <LoginPassFrom loginMethod={loginMethod} trackID={trackID} />
    case 3:
        return <LoginVerificationFrom />
    default:
        return <LoginForm />
}
}
