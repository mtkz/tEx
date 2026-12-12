'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { CustomHeroInput } from '@/components/elements/CustomHeroInput'
import { GoogleSSObtn } from '@/components/pages/auth/oAuth/GoogleSSObtn'
import { ROUTES } from '@/utils/routes'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { HeroImgGuest } from 'public/assets/images'
import React, { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'

export const HeroGuestView = () => {
  const [userInput, setUserInput] = useState<string>('')

  const {t} = useTranslation('home')

  const {push} = useRouter()

  return (
    <div className='flex justify-between items-center gap-16 max-smDesktop:flex-col-reverse max-smDesktop:gap-8'>
      <div className='flex flex-col gap-10 w-[576px]'>
        <div className='space-y-6'>
          <h1 className='text-6xl-bold !leading-[1.2]'>
            <Trans
              t={t}
              i18nKey={'heroGuestView.title'}
              components={{
                span1: <span className='text-primary'/>,
                span2: <span className='text-primary'/>
              }}
            />
          </h1>
          <p className='text-2xl'>{t('heroGuestView.subtitle')}</p>
        </div>
        <div className='flex flex-col gap-2'>
          <div className='flex gap-2'>
            <CustomHeroInput variant='bordered' value={userInput} onValueChange={setUserInput} placeholder={t('heroGuestView.inputPlaceholder')}/>
            <CustomButton color='primary' onPress={() => {push(`${ROUTES.signUp}${userInput ? `?userInput=${userInput}` : ''}`)}}>{t('heroGuestView.cta')}</CustomButton>
          </div>
          <GoogleSSObtn/>
        </div>
      </div>
      <div>
        <Image src={HeroImgGuest} alt='Hero image' width={486} height={486} className='max-smDesktop:w-[350px] h-auto'/>
      </div>
    </div>
  )
}
