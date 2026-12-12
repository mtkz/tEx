'use client'
import React from 'react'
import { CustomButton } from '../elements/CustomButton'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Icon } from '@iconify/react'
import { NavItemT } from './SideNavbar'
import { useTranslation } from 'react-i18next'

export const NavLink = ({ href, isSelected, icon, description, label, isSoon }: NavItemT) => {

  const { t } = useTranslation()

  return (
    <CustomButton
      variant={isSelected ? 'solid' : 'light'}
      as={isSoon ? 'div' : Link} href={isSoon ? undefined : href}
      role={isSoon ? 'div' : 'button'}
      radius='none'
      className={cn('hover:text-primary py-4 px-6 gap-2 justify-start min-h-14 max-smDesktop:min-w-fit', isSelected && 'smDesktop:bg-background !text-primary')}
      startContent={
        <Icon icon={icon} width={24} />
      }
    >
      <div className='flex flex-col'>
        <span className='text-xl capitalize'>{label}</span>
        <span className={cn('text-sm text-content4-foreground', isSoon && 'text-primary' ,(!description && !isSoon) && 'hidden')}>{isSoon ? t('common:comingSoon') : description}</span>
      </div>
    </CustomButton>
  )
}
