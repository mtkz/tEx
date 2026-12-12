"use client"
import CopyBtn from '@/components/elements/CopyBtn'
import { CustomButton } from '@/components/elements/CustomButton'
import { CustomCard } from '@/components/elements/CustomCard'
import Image from 'next/image'
import { referralGift } from 'public/assets/images'
import React from 'react'
import { Trans, useTranslation } from 'react-i18next'

const PERCENTAGE = 10
const REFERRAL = 'RYbFHE'

export const ReferralCardSection = () => {

  const { t } = useTranslation('user')

  return (
    <CustomCard
      data-coming-soon={t('common:comingSoon')}
      className={`flex-row p-6 justify-between items-center relative after:content-[attr(data-coming-soon)] after:absolute after:inset-0 after:bg-content1 after:bg-opacity-50 after:backdrop-blur-sm after:flex after:justify-center after:items-center after:text-2xl-semibold select-none`}>
      <div className='space-y-4'>
        <div className='flex flex-col gap-1'>
          <span className='text-xl-semibold'>{t('referralSection.title')}</span>
          <div className='[&>*]:inline text-sm'>
            <Trans
              t={t}
              i18nKey={'referralSection.subtitle'}
              values={{
                percentage: PERCENTAGE
              }}
              components={{
                span1: <span className='text-primary' />
              }}
            />
          </div>
        </div>
        <div className='flex flex-col gap-1'>
          <div className='flex gap-1 items-center'>
            <span className='text-sm'>{t('referralSection.referralCode')}</span>
            <div className='font-semibold'>
              <span>{REFERRAL}</span>
              <CopyBtn text={REFERRAL} size='16' />
            </div>
          </div>
          <CustomButton color='primary' size='md'>
            {t('referralSection.cta')}
          </CustomButton>
        </div>
      </div>
      <div className='relative w-[164px] h-[164px]'>
        <Image src={referralGift} alt='referral gift' fill />
      </div>
    </CustomCard>
  )
}
