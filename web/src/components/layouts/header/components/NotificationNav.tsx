import { CustomButton } from '@/components/elements/CustomButton'
import React from 'react'
import { Icon } from '@iconify/react';
import ChatIcon from '@iconify-icons/solar/dialog-2-outline';

export const NotificationNav = () => {
  return (
    <CustomButton isIconOnly size='fitIcon' aria-label='notification button'>
        <Icon icon={ChatIcon} width={24}/>
    </CustomButton>
  )
}
