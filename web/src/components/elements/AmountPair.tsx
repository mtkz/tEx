import { cn } from '@/lib/utils'
import { formatWithCommas } from '@/utils'
// import { formatWithCommas, truncateToPrecision } from '@/utils'
import React from 'react'

type ClassNameT = string

type AmountPairT = {
  amount?: string
  currencySymbol?: string
  precision?: number
}

interface AmountPairProps {
  className?: ClassNameT
  amountPair: AmountPairT
}

export const AmountPair: React.FC<AmountPairProps> = ({ amountPair, className }) => {

  const { amount, currencySymbol } = amountPair

  return (
    <div className={cn('flex gap-0.5', className)}>
      <span className='rtl:order-2'>
        {/* {
          formatWithCommas(
            truncateToPrecision(+Number(amount), precision ?? 0)
          ) || '- -'
        } */}
        {
          amount ? formatWithCommas(amount.toString()) : '- -'
        }
      </span>
      <span className='rtl:order-1'>{currencySymbol || '- -'}</span>
    </div>
  )
}
