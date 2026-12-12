"use client"
import { Input } from '@heroui/react'
import Image from 'next/image'
import { iranFlag } from 'public/assets/icons'
import React from 'react'
import { useTranslation } from 'react-i18next'

export const LocationField = () => {

  const {t} = useTranslation('profile')

  return (
    <Input
        size='lg'
        radius='sm'
        isDisabled
        className='cursor-none'
        variant='bordered'
        defaultValue={t('iran')}
        label={t('location')}
        labelPlacement='outside'
        startContent={<Image src={iranFlag} alt="iran flag" width={18} height={18} />}
        isReadOnly
    />
  )
}
