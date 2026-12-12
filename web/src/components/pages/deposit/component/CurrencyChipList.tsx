'use client'
import React from 'react'
import cn from 'classnames'
import CurrencyDisplay from '@/components/elements/CurrencyDisplay'
import { Chip } from '@heroui/react'
import { CurrencyT } from '@/queries/public/useGetAllCurrenciesQuery'
import { BalanceT } from '@/queries/spot/balanceQuery'

interface CurrencyChipListProps {
  currencies: CurrencyT[] | BalanceT[]
  selectedCurrency?: CurrencyT | BalanceT
  filterTag?: string
  onSelect: (currency: CurrencyT | BalanceT) => void
}

export const CurrencyChipList: React.FC<CurrencyChipListProps> = ({
  currencies,
  selectedCurrency,
  filterTag,
  onSelect,
}) => {
  // Apply tag filter if provided
  const filteredCurrencies = filterTag
    ? currencies.filter((currency) => currency.tags?.[0]?.slug === filterTag)
    : currencies

  if (!filteredCurrencies.length) return null

  return (
    <div className="flex items-center gap-2">
      {filteredCurrencies.map((currency) => {
        const isSelected = currency.symbol === selectedCurrency?.symbol
        return (
          <Chip
            key={currency.symbol}
            classNames={{ base: cn('cursor-pointer py-1 px-0 h-auto', isSelected ? 'bg-primary/50' : 'dark:bg-default-surface bg-content3') }}
            size="lg"
            onClick={() => onSelect(currency)}
          >
            <CurrencyDisplay
              isSymbolIcon
              symbol={currency.symbol}
              SymbolURL={currency.iconUrl}
            />
          </Chip>
        )
      })}
    </div>
  )
}