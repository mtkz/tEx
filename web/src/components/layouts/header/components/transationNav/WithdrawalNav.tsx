'use client'
import { CustomButton, CustomButtonProps } from '@/components/elements/CustomButton'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Icon, IconifyIcon } from '@iconify/react'
import ArrowDown from '@iconify-icons/solar/alt-arrow-down-outline'
import CryptoIcon from '@iconify-icons/solar/text-bold-circle-outline'
import FiatIcon from '@iconify-icons/solar/text-circle-outline'
import { TransactionOptionWrapper } from './TransactionOptionWrapper'
import { ROUTES } from '@/utils/routes'
import HoverPopover from '@/components/elements/HoverPopover'

enum WITHDRAWAL_OPTIONS {
  Crypto,
  Fiat
}

type WithdrawalOption = {
  key: WITHDRAWAL_OPTIONS
  title: string
  description: string
  icon: IconifyIcon,
  href: string,
}

interface WithdrawalNavProps extends CustomButtonProps {
  isDisableHover?: boolean
}

export const WithdrawalNav: React.FC<WithdrawalNavProps> = (btnProps) => {
  const { t } = useTranslation('asset')

  const WITHDRAWAL_OPTIONS_LIST: WithdrawalOption[] = [
    {
      key: WITHDRAWAL_OPTIONS.Crypto,
      title: t('withdrawalOptions.crypto.title'),
      description: t('withdrawalOptions.crypto.des'),
      icon: CryptoIcon,
      href: ROUTES.withdraw(),
    },
    {
      key: WITHDRAWAL_OPTIONS.Fiat,
      title: t('withdrawalOptions.fiat.title'),
      description: t('withdrawalOptions.fiat.des'),
      icon: FiatIcon,
      href: ROUTES.withdraw('fiat'),
    }
  ]

  return (
    <HoverPopover
      isDisableHover={btnProps.isDisableHover}
      popoverProps={
        {
          classNames: { content: 'flex flex-col items-stretch p-3 space-y-8 !max-w-[350px] min-w-[300px]' },
          placement: 'bottom'
        }
      }
      content={
        <div className="space-y-4">
          {WITHDRAWAL_OPTIONS_LIST.map((option) => (
            <div key={option.key} className="space-y-2">
              <TransactionOptionWrapper
                key={option.key}
                icon={option.icon}
                title={option.title}
                href={option.href}
                description={option.description}
              />
            </div>
          ))}
        </div>
      }
    >
      <CustomButton
        size="md"
        variant='bordered'
        endContent={<Icon icon={ArrowDown} width={20} />}
        {...btnProps}
      >
        {t('common:withdraw')}
      </CustomButton>
    </HoverPopover>
  )
}