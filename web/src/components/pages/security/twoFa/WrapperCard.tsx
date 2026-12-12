'use client'
import { CardBody, CardHeader } from '@heroui/react'
import { useParams } from 'next/navigation'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { StepWrapper } from './StepWrapper'
import { ContentWrapper } from './ContentWrapper'
import { CustomCard } from '@/components/elements/CustomCard'

export const WrapperCard = () => {
  const { method } = useParams()
  const { t } = useTranslation('security')

  const TWO_FA_HEADERS = {
    link: {
      title: t('common:link'),
      description: t('twoFaLinkDes')
    },
    change: {
      title: t('common:change'),
      description: t('twoFaChangeDes')
    },
    unbind: {
      title: t('unbind'),
      description: t('twoFaUnbindDes')
    }
  }

  const headerData = TWO_FA_HEADERS[method as keyof typeof TWO_FA_HEADERS]

  return (
    <CustomCard className='py-6 px-10 space-y-8'>
      <CardHeader className="flex flex-col gap-3 max-w-[520px] items-start p-0">
        <h1 className="text-3xl-semibold">
          {headerData.title} {t('googleAuthenticator')}
        </h1>
        <p className="text-foreground-400">{headerData.description}</p>
      </CardHeader>
      <CardBody className='p-0 space-y-8'>
        {method !== 'unbind' && <StepWrapper/>}
        <ContentWrapper/>
      </CardBody>
    </CustomCard>
  )
}