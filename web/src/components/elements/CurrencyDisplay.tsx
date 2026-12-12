import { cn } from '@/lib/utils'
import Image from 'next/image'
import React from 'react'

interface CurrencyDisplayProps {
  symbol: string,
  variants?: 'default' | 'withName',
  currencyName?: string,
  direction?: 'row' | 'column',
  isSymbolIcon?: boolean
  SymbolURL?: string
}

const CurrencyDisplay = ({ symbol, variants = 'default', currencyName, direction = 'row', isSymbolIcon = true, SymbolURL }: CurrencyDisplayProps) => {
  return (
    <div className={cn('flex gap-2 items-center', !isSymbolIcon && 'block')}>
      <div className={cn('w-6 h-6 rounded-full overflow-clip', !isSymbolIcon && 'hidden')}>
        {
          SymbolURL
            ?
            <Image quality={100} src={SymbolURL} alt={symbol} width={16} height={16} className='w-full h-full'/>
            :
            <div className={cn('w-full h-full bg-warning')}></div>
        }
      </div>
      <div className={cn('block', variants === 'withName' && 'flex gap-1 items-center', direction === 'column' && 'flex-col gap-0 items-start')}>
        <span className='text-sm-semibold'>{symbol}</span>
        <span className={cn('text-xs text-foreground-400', variants !== 'withName' && 'hidden')}>{currencyName}</span>
      </div>
    </div>
  )
}

export default CurrencyDisplay