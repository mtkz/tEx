'use client'
import { CustomButton, CustomButtonProps } from '@/components/elements/CustomButton'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Icon, IconifyIcon } from '@iconify/react'
import ArrowDown from '@iconify-icons/solar/alt-arrow-down-outline'
import OnChainIcon from '@iconify-icons/solar/import-outline'
import AccountIcon from '@iconify-icons/solar/home-angle-outline'
import CardIcon from '@iconify-icons/solar/card-send-outline'
import VerifiedIcon from '@iconify-icons/solar/bill-check-outline'
import { TransactionOptionWrapper } from './TransactionOptionWrapper'
import { ROUTES } from '@/utils/routes'
import HoverPopover from '@/components/elements/HoverPopover'

enum DEPOSIT_OPTIONS {
  onChain,
  account,
  card,
  verified,
}

type DepositOption = {
  key: DEPOSIT_OPTIONS
  title: string
  description: string
  icon: IconifyIcon
  href: string
  group: 'crypto' | 'toman'
}

interface DepositNavProps extends CustomButtonProps {
  isDisableHover?: boolean
}

export const DepositNav:React.FC<DepositNavProps> = (btnProps) => {
  const { t, i18n:{language} } = useTranslation('asset')

  const DEPOSIT_OPTIONS_LIST: DepositOption[] = [
    {
      key: DEPOSIT_OPTIONS.onChain,
      title: t('depositOptions.onChain.title'),
      description: t('depositOptions.onChain.des'),
      icon: OnChainIcon,
      href: ROUTES.deposit(),
      group: 'crypto',
    },
    {
      key: DEPOSIT_OPTIONS.card,
      title: t('depositOptions.card.title'),
      description: t('depositOptions.card.des'),
      icon: CardIcon,
      href: ROUTES.fiatDeposit(language, 'card-to-card'),
      group: 'toman',
    },
    {
      key: DEPOSIT_OPTIONS.verified,
      title: t('depositOptions.verified.title'),
      description: t('depositOptions.verified.des'),
      icon: VerifiedIcon,
      href: ROUTES.fiatDeposit(language, 'verified-deposit'),
      group: 'toman',
    },
    {
      key: DEPOSIT_OPTIONS.account,
      title: t('depositOptions.account.title'),
      description: t('depositOptions.account.des'),
      icon: AccountIcon,
      href: ROUTES.fiatDeposit(language, 'account-to-account'),
      group: 'toman',
    }
  ]

  // Group options by "crypto" and "toman"
  const groupedOptions = {
    crypto: DEPOSIT_OPTIONS_LIST.filter((o) => o.group === 'crypto'),
    toman: DEPOSIT_OPTIONS_LIST.filter((o) => o.group === 'toman'),
  }

  return (
    <HoverPopover
      isDisableHover={btnProps.isDisableHover}
      popoverProps={
        {
          classNames: {content: 'flex flex-col items-stretch p-3 space-y-8 !max-w-[350px] min-w-[300px]'}, 
          placement:'bottom'
        } 
      }
      content={
        <div className="space-y-4">
          {Object.entries(groupedOptions).map(([group, options]) => (
            <div key={group}>
              <h4 className="text-sm font-semibold text-foreground-400 mb-2 flex gap-0.5">
                <span>{t('common:deposit', {item: t(`common:${group}`)})}</span>
              </h4>
              <div className="space-y-2">
                {options.map((option) => (
                  <TransactionOptionWrapper
                    key={option.key}
                    icon={option.icon}
                    title={option.title}
                    href={option.href}
                    description={option.description}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      }
    >
      <CustomButton
        size="md"
        color="primary"
        endContent={<Icon icon={ArrowDown} width={20} />}
        {...btnProps}
      >
        {t('common:deposit')}
      </CustomButton>
    </HoverPopover>
  )
}