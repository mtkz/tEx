'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import RecordData from '@/components/elements/RecordData'
import React from 'react'
import { ConvertSideT, SelectCurrencyModal } from './SelectCurrencyModal'
import { useConvertStore } from '../hooks/useConvertStore'
import { ConvertAmountInput } from './ConvertAmountInput'
import { useSwapCurrency } from '../hooks/useSwapConvert'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../auth/authStore'

interface ConvertInputWrapperProps {
  headSlot: React.ReactNode,
  footerSlot?: React.ReactNode,
  label: string,
  side: ConvertSideT,
  symbol: string
}

interface ConvertFormValuesT {
  consumeAmount: number
}

export const ConvertInputWrapper = ({ headSlot, label, side, symbol, footerSlot }: ConvertInputWrapperProps) => {

  const { fromMaximum, fromMinimum, fromPrecision ,toMaximum, toMinimum, toPrecision, fromCoinBalance:{available} } = useConvertStore()
  const {watch} = useFormContext<ConvertFormValuesT>()
  const consumeAmount = watch('consumeAmount')

  const {isLoggedIn} = useAuthStore()

  const { swapHandler } = useSwapCurrency()

  const {t} = useTranslation('convert')

  return (
    <CustomCard className='p-3 gap-4' radius='md' fullWidth>
      <RecordData label={label} isSlot slot={headSlot} />
      <div className='flex items-center justify-between'>
        <SelectCurrencyModal side={side} symbol={symbol} />
        <div onClick={side === 'TO' ? swapHandler : undefined}>
          <ConvertAmountInput
            minAmount={side === 'FROM' ? fromMinimum : toMinimum}
            maxAmount={side === 'FROM' ? fromMaximum : toMaximum}
            precision={side === 'FROM' ? fromPrecision : toPrecision}
            fieldName={side === 'FROM' ? 'consumeAmount' : 'receivedAmount'}
          />
        </div>
      </div>
      <div className='flex justify-between gap-2 min-h-10'>
        <div className='text-danger text-sm-medium'>
          {
           side === 'FROM' && ((isLoggedIn && consumeAmount > available) ? t('balanceLowError') : consumeAmount > fromMaximum ? t('maxFloatError', {maximum: fromMaximum}) : consumeAmount < fromMinimum ? t('minBelowError', {minimum: fromMinimum}) : '')
          }
        </div>
        {footerSlot}
      </div>
    </CustomCard>
  )
}
