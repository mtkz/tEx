import { AmountPair } from '@/components/elements/AmountPair'
import { Addfund } from '@/components/fragments/AddFund'
import { cn } from '@/lib/utils'
import React from 'react'
import { useTranslation } from 'react-i18next'

interface AvailableBalanceProps {
  symbol: string | undefined,
  balance: string | number | undefined,
  isAddFund?: boolean
}

export const AvailableBalance = ({ balance, symbol, isAddFund }: AvailableBalanceProps) => {

  const { t } = useTranslation('convert')

  return (
    <div className='flex items-center gap-2 text-foreground-400'>
      <span>{t('available')}</span>
      <div className={cn(isAddFund ? 'flex items-center gap-1 text-default-foreground' : undefined)}>
        <AmountPair amountPair={{ amount: balance ? balance.toString() : '- -', currencySymbol: symbol }} />
        {isAddFund && <Addfund symbol={symbol} />}
      </div>
    </div>
  )
}
