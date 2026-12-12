'use client'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Skeleton, useDisclosure } from '@heroui/react'
import CurrencyDisplay from '@/components/elements/CurrencyDisplay'
import useGetAllCurrenciesQuery, { CurrencyT } from '@/queries/public/useGetAllCurrenciesQuery'
import { SearchModal } from './SearchModal'
import { SelectableList } from './SelectableList'
import { CurrencyChipList } from './CurrencyChipList'
import { ContentSectionWrapper } from './ContentSectionWrapper'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'next/navigation'

const CURRENCIES_CHIP_LENGTH = 6

interface SelectCurrencyModalProps {
    isShortcut?: boolean
}

export const SelectCurrencyModal = ({ isShortcut }: SelectCurrencyModalProps) => {
    const isFirstMount = useRef(true)

    const { setValue } = useFormContext()

    const { data: currenciesListData, isLoading } = useGetAllCurrenciesQuery()
    const [selectedCurrency, setSelectedCurrency] = useState<CurrencyT>()
    const [searchTerm, setSearchTerm] = useState('')

    const disclosure = useDisclosure()

    const searchParams = useSearchParams()

    const { t } = useTranslation()

    const cryptoCurrencies = useMemo(() => {
        if (!currenciesListData?.currencies) return []
        return currenciesListData.currencies.filter((currency) => currency.type.toLowerCase() === 'crypto')
    }, [currenciesListData?.currencies])

    const filteredCurrencies = useMemo(() => {
        if (!searchTerm) return cryptoCurrencies

        return cryptoCurrencies.filter(
            (currency) =>
                currency.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                currency.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [cryptoCurrencies, searchTerm])

    useEffect(() => {
        const currencies = cryptoCurrencies
        if (!currencies || currencies.length === 0) return

        if (isFirstMount.current) {
            isFirstMount.current = false

            const currencyParam = searchParams.get('currency')
            const foundCurrency = currencies.find(
                (currency) => currency.symbol === currencyParam
            )
            setSelectedCurrency(foundCurrency ?? currencies[0])
        }
    }, [cryptoCurrencies.length, searchParams])


    useEffect(() => {
        if (!selectedCurrency) return
        setValue('currencySymbol', selectedCurrency.symbol)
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
                                                setSelectedCurrency(currency as CurrencyT)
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
                                            <CurrencyDisplay
                                                isSymbolIcon
                                                symbol={currency.symbol}
                                                currencyName={currency.name}
                                                SymbolURL={currency.iconUrl}
                                                variants="withName"
                                                direction="column"
                                            />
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
                                    setSelectedCurrency(currency as CurrencyT)
                                    disclosure.onClose()
                                }}
                            />
                        }
                    </>
            }
        </div>
    )
}