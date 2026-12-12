import { CustomButton } from '@/components/elements/CustomButton'
import { formatWithCommas, getBaseAndQuoteFromPair } from '@/utils'
import { ROUTES } from '@/utils/routes'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

interface MarketBoxProps {
  currencyIcon: string,
  market: string,
  closePrice: number,
  openPrice: number,
}

export const MarketBox: React.FC<MarketBoxProps> = ({ currencyIcon, market, openPrice, closePrice }) => {

  const { base, quote } = getBaseAndQuoteFromPair(market)

  const change = ((closePrice - openPrice) / openPrice) * 100;
  const isPositive = change >= 0;

  return (
    <CustomButton as={Link} href={ROUTES.spotTrade(market)} size='fitIcon' variant='light' className='flex flex-col gap-3 items-start hover:bg-transparent'>
      <div className='flex gap-1 items-center'>
        <Image src={currencyIcon} alt={market} width={24} height={24} className='rounded-full'/>
        <div className='text-foreground-400 text-sm'>
          <span className='font-medium text-default-foreground'>{base}</span>
          /{quote}
        </div>
      </div>
      <div className='flex flex-col gap-1'>
        <span className='text-base-medium'>{closePrice ? formatWithCommas(closePrice) : '--'}</span>
        <span className={`flex items-center text-xs ${isPositive ? "text-success" : "text-danger"}`}>{isPositive ? '+' : '-'}{change ? change.toFixed(2) : '--'}%</span>
      </div>
    </CustomButton>
  )
}
