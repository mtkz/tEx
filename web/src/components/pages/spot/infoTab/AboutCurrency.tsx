import React from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@iconify/react';
import InfoCircle from '@iconify-icons/solar/info-circle-bold';

interface AboutCurrencyProps {
  about: {
    fa?: string,
    en?: string
  }
}

const AboutCurrency: React.FC<AboutCurrencyProps> = ({ about }) => {
  const { t, i18n:{language} } = useTranslation('common')

  return (
    <div className='space-y-1 lg:w-fit w-full'>
      <div className='flex items-center gap-1'>
        <Icon icon={InfoCircle} className='[&_*]:text-default-foreground' />
        <span>{t('about')}</span>
      </div>
      <p className='text-sm lg:max-h-[300px] overflow-y-auto table-scrollbar text-start'>{language === 'fa' ?  about.fa : about.en}</p>
    </div>
  )
}

export default AboutCurrency