'use client'
import AddToFavorites from '@/components/elements/addToFavorites/AddToFavorites'
import { AmountPair } from '@/components/elements/AmountPair'
import { ChangePriceChip } from '@/components/elements/ChangePriceChip'
import { CustomCard } from '@/components/elements/CustomCard'
import { getBaseAndQuoteFromPair } from '@/utils'
import Image from 'next/image'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Link as HeroLink } from '@heroui/react'
import Link from 'next/link'
import { useCoinPriceStore } from '../../store/useCoinPriceStore'

export const TokenPriceCard = () => {

  const { t } = useTranslation('coin-price')

  const { baseName, close, iconUrl, market, open, baseSymbol, website, whitePaper } = useCoinPriceStore() ?? {}

  const { quote: quoteSymbol } = getBaseAndQuoteFromPair(market || '')

  return (
    <section className='py-12 space-y-3'>
      <CustomCard className='bg-transparent border-1 border-divider p-6 flex-row justify-between items-center'>
        <div className='flex gap-3 items-center'>
          {iconUrl && <Image src={iconUrl} alt={baseName || ''} width={92} height={92} className='rounded-full' />}
          <div className='space-y-3'>
            <div className='flex gap-1'>
              <h1 className='text-2xl-semibold'>{baseName ? t('pageTitle', { coinName: baseName }) : '- -'}</h1>
              <p className='text-xl text-foreground-400'>({baseSymbol || '- -'})</p>
            </div>
            <div className='flex gap-2 items-center'>
              <AddToFavorites
                favoriteItem={market ? market.toLocaleUpperCase() : "- -"}
                size="xl"
                variant="bordered"
              />
              <span className="text-xl-semibold">
                {baseName || "- -"}
              </span>
            </div>
          </div>
        </div>
        <div className='flex flex-col gap-3 items-end'>
          <AmountPair amountPair={{ amount: close || '- -', currencySymbol: quoteSymbol }} className='text-2xl-medium' />
          <ChangePriceChip
            chipProps={{
              variant: 'flat',
              size: 'lg',
              classNames: { content: 'text-xl-semibold' }
            }}
            priceProps={{
              close: close || '',
              open: open || ''
            }}
          />
        </div>
      </CustomCard>
      <div className='flex gap-6 direction-ltr rtl:justify-end'>
          <HeroLink isExternal showAnchorIcon as={Link} href={website as string}>{website}</HeroLink>
          {
            whitePaper && <HeroLink isExternal showAnchorIcon as={Link} href={whitePaper as string}>{whitePaper}</HeroLink>
          }
      </div>
    </section>
  )
}
