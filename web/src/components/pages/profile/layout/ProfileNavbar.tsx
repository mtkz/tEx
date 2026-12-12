'use client'
import React from 'react'
import { SideNavbar } from '@/components/layouts/SideNavbar'
import { useReturnProfileNavList } from './useReturnProfileNavList'

export const ProfileNavbar = () => {

    const navList = useReturnProfileNavList()

    return (
        <SideNavbar navList={navList}/>
    )
}
