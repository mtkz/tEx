'use client'
import { Button } from '@heroui/react'
import React from 'react'
import { Icon } from '@iconify/react';
import AltArrowRight from '@iconify-icons/solar/alt-arrow-right-outline';
import { useTranslation } from 'react-i18next';

const ViewModalTPSL = () => {

  const {t} = useTranslation('common')

  return (
    <Button color="primary" endContent={<Icon icon={AltArrowRight} className='rtl:rotate-180'/>} size="sm" variant="light">{t('view')}</Button>
  )
}

export default ViewModalTPSL