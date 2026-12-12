'use client'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Skeleton, useDisclosure } from '@heroui/react'
import CurrencyDisplay from '@/components/elements/CurrencyDisplay'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { SearchModal } from '../../deposit/component/SearchModal'
import { ContentSectionWrapper } from '../../deposit/component/ContentSectionWrapper'
import { CurrencyChipList } from '../../deposit/component/CurrencyChipList'
import { SelectableList } from '../../deposit/component/SelectableList'
import { useBalancesQuery } from '@/queries'
import { BalanceT } from '@/queries/spot/balanceQuery'
import { useWithdrawStore } from '../hooks/useWithdrawStore'
import { useSearchParams } from 'next/navigation'

const CURRENCIES_CHIP_LENGTH = 6

interface SelectCurrencyModalProps {
    isShortcut?: boolean,
}

export const SelectCurrencyModal = ({ isShortcut }: SelectCurrencyModalProps) => {

    const isFirstMount = useRef(true)

    const { setValue } = useFormContext()
    const { setAvailable, setTotal } = useWithdrawStore()

    const { data: currenciesListData, isLoading } = useBalancesQuery()
    const [selectedCurrency, setSelectedCurrency] = useState<BalanceT>()
    const [searchTerm, setSearchTerm] = useState('')

    const disclosure = useDisclosure()

    const searchParams = useSearchParams()

    const { t } = useTranslation()

    const cryptoCurrencies = useMemo(() => {
        if (!currenciesListData?.balances) return []
        return currenciesListData.balances.filter((currency) => currency.type.toLowerCase() === 'crypto')
    }, [currenciesListData?.balances])

    const filteredCurrencies = useMemo(() => {
        if (!searchTerm) return cryptoCurrencies

        return cryptoCurrencies.filter(
            (currency) =>
                currency.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                currency.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [cryptoCurrencies, searchTerm])

    useEffect(() => {
        const balances = cryptoCurrencies
        if (!balances || balances.length === 0) return

        if (isFirstMount.current) {
            isFirstMount.current = false

            const currencyParam = searchParams.get("currency")
            const foundCurrency = balances.find(
                (currency) => currency.symbol === currencyParam
            )
            setSelectedCurrency(foundCurrency ?? balances[0])
        }
    }, [cryptoCurrencies.length, searchParams])


    useEffect(() => {
        if (!selectedCurrency) return
        setValue('currencySymbol', selectedCurrency.symbol)
        setAvailable(selectedCurrency.available)
        setTotal(selectedCurrency.total)
    }, [selectedCurrency])

    return (
        <div className='flex flex-col gap-2'>
            {
                isLoading
                    ?
                    <>
                        <Skeleton className='h-12 rounded-small w-full' />
                        <div className='flex items-center gap-2'>
                            {
                                Array.from({ length: CURRENCIES_CHIP_LENGTH }).map((_, i) => (
                                    <Skeleton key={i + 1} className='h-8 w-20 rounded-full' />
                                ))

                            }
                        </div>
                    </>
                    :
                    <>
                        <SearchModal
                            {...disclosure}
                            modalTitle={t('common:select', { item: t('common:currency') })}
                            label={
                                selectedCurrency ? (
                                    <CurrencyDisplay
                                        SymbolURL={selectedCurrency.iconUrl}
                                        currencyName={selectedCurrency?.name}
                                        symbol={selectedCurrency?.symbol}
                                        variants="withName"
                                        direction="column"
                                    />
                                ) : (
                                    <div className="text-start text-divider">{t('common:select', { item: t('common:currency') })}</div>
                                )
                            }
                            fullWidth
                            size="lg"
                            onSearch={(v) => setSearchTerm(v)}
                        >
                            <div className='flex flex-col gap-6'>
                                {
                                    !searchTerm
                                    &&
                                    <ContentSectionWrapper title={t('hotCoin')}>
                                        <CurrencyChipList
                                            currencies={cryptoCurrencies || []}
                                            selectedCurrency={selectedCurrency}
                                            filterTag="hot"
                                            onSelect={(currency) => {
                                                setSelectedCurrency(currency as BalanceT)
                                                disclosure.onClose()
                                            }}
                                        />
                                    </ContentSectionWrapper>
                                }
                                <ContentSectionWrapper title={!searchTerm ? t('common:list', { item: t('common:currencies') }) : undefined}>
                                    <SelectableList
                                        items={filteredCurrencies}
                                        keyProp="symbol"
                                        selectedValue={selectedCurrency?.symbol}
                                        display={(currency) => (
                                            <div className='flex items-center justify-between'>
                                                <CurrencyDisplay
                                                    isSymbolIcon
                                                    symbol={currency.symbol}
                                                    currencyName={currency.name}
                                                    SymbolURL={currency.iconUrl}
                                                    variants="withName"
                                                    direction="column"
                                                />
                                                <div className='flex flex-col items-end'>
                                                    <span className='text-sm-semibold'>{currency.available}</span>
                                                    <span className='text-xs text-foreground-400'>${currency.fiatBalance || '- -'}</span>
                                                </div>
                                            </div>
                                        )}
                                        onSelect={({ item: currency }) => {
                                            setSelectedCurrency(currency)
                                            disclosure.onClose()
                                        }}
                                    />
                                </ContentSectionWrapper>
                            </div>
                        </SearchModal >
                        {
                            isShortcut
                            &&
                            < CurrencyChipList
                                currencies={cryptoCurrencies || []}
                                selectedCurrency={selectedCurrency}
                                filterTag="hot"
                                onSelect={(currency) => {
                                    setSelectedCurrency(currency as BalanceT)
                                    disclosure.onClose()
                                }}
                            />
                        }
                    </>
            }
        </div>
    )
}