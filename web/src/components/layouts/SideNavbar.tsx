'use client'
import React, { useRef, useState, useEffect } from 'react'
import { NavLink } from './NavLink'
import { IconifyIcon } from '@iconify/react/dist/iconify.js'
import { usePathname } from 'next/navigation'
import CustomScrollButtons from '../elements/CustomScrollButtons'

export type NavItemT = {
    key: string
    label: string
    icon: IconifyIcon
    href: string
    isSelected?: boolean
    description?: string,
    isSoon?: boolean
}

interface SideNavbarProps {
    navList: NavItemT[]
}

export const SideNavbar = ({ navList }: SideNavbarProps) => {

    const baseElementRef = useRef<HTMLDivElement | null>(null)

    const pathname = usePathname()

    const scrollableElementRef = useRef<HTMLDivElement>(null)
    const [isMounted, setIsMounted] = useState(false)

    // Wait until the scrollable element exists in the DOM
    useEffect(() => {
        if (scrollableElementRef.current) {
            setIsMounted(true)
        }
    }, [scrollableElementRef.current])

    useEffect(() => {
        if (!baseElementRef.current) return

        const scrollHandler = () => {
            if (window.scrollY > 20) {
                baseElementRef.current?.classList.remove('smDesktop:!pt-16')
            } else {
                baseElementRef.current?.classList.add('smDesktop:!pt-16')
            }
        }

        window.addEventListener('scroll', scrollHandler, {passive: true})

        return () => window.removeEventListener('scroll', scrollHandler)
    }, [])

    return (
        <div ref={baseElementRef} className='smDesktop:bg-desktop-default smDesktop:fixed top-0 ltr:left-0 rtl:right-0 bottom-0 min-h-full !p-0 smDesktop:!pt-16 transition-all ease-out duration-300'>
            <div className='flex justify-between relative overflow-hidden max-smDesktop:px-6 max-smDesktop:bg-desktop-default max-smDesktop:py-3 smDesktop:mt-8 -mt-[0.4375rem] smDesktop:[&>.absolute]:hidden'>
                {isMounted && <CustomScrollButtons scrollableElement={scrollableElementRef} direction="start" />}
                <div className='flex smDesktop:flex-col smDesktop:gap-3 gap-8 scrollable-horizontal' ref={scrollableElementRef}>
                    {navList.map((nav) => (
                        <NavLink
                            key={nav.key}
                            label={nav.label}
                            icon={nav.icon}
                            href={nav.href}
                            description={nav.description}
                            isSoon={nav.isSoon}
                            isSelected={pathname.includes(nav.href)}
                        />
                    ))}
                </div>
                {isMounted && <CustomScrollButtons scrollableElement={scrollableElementRef} direction="end" />}
            </div>
        </div>
    )
}