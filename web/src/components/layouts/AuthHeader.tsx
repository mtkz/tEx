'use client'
import Link from 'next/link'
import React from 'react'
import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
} from "@heroui/react";
import { cn } from '@/lib/utils'
import { ThemeSwitcher } from './header/components/ThemeSwitcher';
import LanguageSwitcher from './header/components/LanguageSwitcher';
import { useTranslation } from 'react-i18next';
import LogoIcon from '../elements/LogoIcon';
import { ROUTES } from '@/utils/routes';

const AuthHeader = () => {

  const { t } = useTranslation('brand')

  return (
    <Navbar classNames={{ base: 'w-full static bg-default-100', wrapper: cn('max-w-full') }}>
      <NavbarContent className='justify-normal'>
        <NavbarBrand className='w-fit flex-grow-0'>
          <Link href={ROUTES.home} className="flex items-center text-3xl-bold rtl:gap-2" >
            <LogoIcon width={40} />
            {t('brand:brandName')}
          </Link>
        </NavbarBrand>
      </NavbarContent>

      <NavbarContent justify="end">
        <NavbarItem className="hidden md:flex">
          <ThemeSwitcher />
        </NavbarItem>
        <NavbarItem className="hidden md:flex">
          <LanguageSwitcher />
        </NavbarItem>
      </NavbarContent>
    </Navbar>
  )
}

export default AuthHeader