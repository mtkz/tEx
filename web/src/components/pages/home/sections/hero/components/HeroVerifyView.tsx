'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { ROUTES } from '@/utils/routes'
import Image from 'next/image'
import Link from 'next/link'
import { HeroImgVerify } from 'public/assets/images'
import React from 'react'
import { Trans, useTranslation } from 'react-i18next'

export const HeroVerifyView = () => {

  const {t} = useTranslation('home')

  return (
    <div className=' flex justify-between items-center gap-16 max-smDesktop:flex-col-reverse max-smDesktop:gap-8'>
      <div className='flex flex-col gap-10 w-[576px]'>
        <div className='space-y-6'>
          <h1 className='text-6xl-bold !leading-[1.2]'>
            <Trans
              t={t}
              i18nKey={'heroVerifyView.title'}
              components={{
                span1: <span className='text-primary' />,
              }}
            />
          </h1>
          <p className='text-2xl'>{t('heroVerifyView.subtitle')}</p>
        </div>
        <CustomButton as={Link} color='primary' className='w-fit' href={ROUTES.identityVerification}>{t('heroVerifyView.cta')}</CustomButton>
      </div>
      <div>
        <Image src={HeroImgVerify} alt='Hero image' width={486} height={486} className='max-smDesktop:w-[350px] h-auto'/>
      </div>
    </div>
  )
}
