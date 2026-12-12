'use client'
import React from 'react'
import { WithdrawCheckResponseT } from '../hooks/useWithdrawCheckMutation'
import { CustomTabs } from '@/components/elements'
import { useTranslation } from 'react-i18next'
import { VerifyEmailForm } from './VerifyEmailForm'
import { VerifyMobileForm } from './VerifyMobileForm'

interface WithdrawVerifyFormProps {
  checkInfoData: WithdrawCheckResponseT
}

enum TABS {
  Email = 'email',
  Mobile = 'mobile'
}

export const WithdrawVerifyForm = ({ checkInfoData }: WithdrawVerifyFormProps) => {
  const { emailEnabled, mobileEnabled } = checkInfoData
  const { t } = useTranslation()

  if (emailEnabled && mobileEnabled) {
    return (
      <CustomTabs
        size="lg"
        className="[&>[data-slot='panel']]:p-0"
        items={[
          {
            key: TABS.Mobile,
            title: t('auth:mobile'),
            content: <VerifyMobileForm checkInfoData={checkInfoData} />
          },
          {
            key: TABS.Email,
            title: t('auth:email'),
            content: <VerifyEmailForm checkInfoData={checkInfoData} />
          }
        ]}
      />
    )
  }

  if (emailEnabled) return <VerifyEmailForm checkInfoData={checkInfoData} />
  if (mobileEnabled) return <VerifyMobileForm checkInfoData={checkInfoData} />

  return null
}