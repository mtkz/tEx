'use client'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Skeleton, useDisclosure } from '@heroui/react'
import CurrencyDisplay from '@/components/elements/CurrencyDisplay'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { SearchModal } from '../../deposit/component/SearchModal'
import { ContentSectionWrapper } from '../../deposit/component/ContentSectionWrapper'
import { SelectableList } from '../../deposit/component/SelectableList'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import useGetCurrenciesQuery, { ConvertCurrencyT } from '@/queries/convert/useGetCurrenciesQuery'
import { useConvertStore } from '../hooks/useConvertStore'
import { ROUTES } from '@/utils/routes'
import { formatWithCommas } from '@/utils'

export type ConvertSideT = 'FROM' | 'TO'

interface SelectCurrencyModalProps {
    side: ConvertSideT,
    symbol: string
}

export const SelectCurrencyModal = ({ side, symbol }: SelectCurrencyModalProps) => {
    symbol = symbol?.toUpperCase()

    const router = useRouter()
    const isFirstMountRef = useRef(true)
    const { setValue } = useFormContext()
    const { t } = useTranslation('convert')
    const searchParams = useSearchParams()

    const {
        setFromCoinBalance,
        setToCoinBalance,
        setFromMaximum,
        setFromMinimum,
        setFromPrecision,
        setToMaximum,
        setToMinimum,
        setToPrecision,
        prevToCoin,
        setPrevToCoin // Add this to your store if not exists
    } = useConvertStore()

    // Get URL parameters
    let { fromCoin } = useParams<{ fromCoin: string }>()
    fromCoin = fromCoin?.toUpperCase()

    // Get 'to' currency from search params
    const toParam = searchParams.get('to')?.toUpperCase()

    const { data: currenciesListData, isLoading, refetch } = useGetCurrenciesQuery({
        symbol,
        options: {
            enabled: false,
        }
    })

    const [selectedCurrency, setSelectedCurrency] = useState<ConvertCurrencyT>()
    const [searchTerm, setSearchTerm] = useState('')
    const disclosure = useDisclosure()

    // ========== ENHANCED DATA FLOW ==========

    // 1. Fetch currencies with optimized conditions
    useEffect(() => {
        console.log('CurrencyModal: Fetching for', { side, symbol })

        if (side === 'FROM' && symbol) {
            // Only fetch if symbol is provided and different from current
            if (!selectedCurrency || selectedCurrency.symbol !== symbol) {
                refetch()
            }
        } else if (side === 'TO' && isFirstMountRef.current) {
            refetch()
            isFirstMountRef.current = false
        }
    }, [side, symbol]) // Simplified dependencies

    // 2. Handle TO currency selection from URL params
    useEffect(() => {
        if (side !== 'TO' || !currenciesListData?.currencies || currenciesListData.currencies.length === 0) return

        const currencies = currenciesListData.currencies

        // Priority order: URL param > store prevToCoin > first index
        let currencyToSelect: ConvertCurrencyT | undefined

        // Check URL param first
        if (toParam) {
            currencyToSelect = currencies.find(
                c => c.symbol.toLowerCase() === toParam.toLowerCase()
            )
            console.log('TO: Found from URL param:', toParam, currencyToSelect?.symbol)
        }

        // If not found in URL, check store
        if (!currencyToSelect && prevToCoin) {
            currencyToSelect = currencies.find(
                c => c.symbol.toLowerCase() === prevToCoin.toLowerCase()
            )
            console.log('TO: Found from store:', prevToCoin, currencyToSelect?.symbol)
        }

        // Default to first index
        if (!currencyToSelect) {
            currencyToSelect = currencies[0]
            console.log('TO: Defaulting to first index:', currencyToSelect?.symbol)
        }

        if (currencyToSelect && currencyToSelect.symbol !== selectedCurrency?.symbol) {
            setSelectedCurrency(currencyToSelect)
        }
    }, [currenciesListData?.currencies, toParam, prevToCoin, side])

    // 3. Handle FROM currency selection from URL params
    useEffect(() => {
        if (side !== 'FROM' || !currenciesListData?.currencies || currenciesListData.currencies.length === 0) return

        const currencies = currenciesListData.currencies

        // Priority: URL fromCoin param > symbol prop
        let currencyToSelect: ConvertCurrencyT | undefined

        if (fromCoin) {
            currencyToSelect = currencies.find(
                c => c.symbol.toLowerCase() === fromCoin.toLowerCase()
            )
            console.log('FROM: Found from URL:', fromCoin, currencyToSelect?.symbol)
        }

        // If URL param not found, use symbol prop
        if (!currencyToSelect && symbol) {
            currencyToSelect = currencies.find(
                c => c.symbol.toLowerCase() === symbol.toLowerCase()
            )
            console.log('FROM: Found from prop:', symbol, currencyToSelect?.symbol)
        }

        // Fallback to first currency
        if (!currencyToSelect && currencies.length > 0) {
            currencyToSelect = currencies[0]
            console.log('FROM: Fallback to first:', currencyToSelect.symbol)
        }

        if (currencyToSelect && currencyToSelect.symbol !== selectedCurrency?.symbol) {
            setSelectedCurrency(currencyToSelect)
        }
    }, [currenciesListData?.currencies, fromCoin, symbol, side])

    // 4. Update form, store, and URL when currency changes
    useEffect(() => {
        if (!selectedCurrency) return

        console.log('CurrencyModal: Selected updated', {
            side,
            symbol: selectedCurrency.symbol,
            prev: selectedCurrency?.symbol
        })

        // Update form
        const formField = side === 'FROM' ? 'consumeSymbol' : 'receivedSymbol'
        setValue(formField, selectedCurrency.symbol, { shouldValidate: true })

        // Update market data
        if (selectedCurrency.market) {
            const { market } = selectedCurrency
            if (market?.base === selectedCurrency.symbol) {
                if (side === 'TO') {
                    setFromMaximum(market.priceConvertMaximum)
                    setFromMinimum(market.priceConvertMinimum)
                    setFromPrecision(market.pricePrecision)
                    setToMaximum(market.quantityConvertMaximum)
                    setToMinimum(market.quantityConvertMinimum)
                    setToPrecision(market.quantityPrecision)
                } else {
                    setFromMaximum(market.quantityConvertMaximum)
                    setFromMinimum(market.quantityConvertMinimum)
                    setFromPrecision(market.quantityPrecision)
                    setToMaximum(market.priceConvertMaximum)
                    setToMinimum(market.priceConvertMinimum)
                    setToPrecision(market.pricePrecision)
                }
            }
        }

        // Update balance
        const available = (!selectedCurrency.available ||
            selectedCurrency.available === '' ||
            selectedCurrency.available === '0')
            ? 0
            : Number(selectedCurrency.available)

        const balanceData = {
            available,
            fiatBalance: selectedCurrency.fiatBalance || '0'
        }

        if (side === 'FROM') {
            setFromCoinBalance(balanceData)
        } else {
            setToCoinBalance(balanceData)
            // Store TO coin for persistence
            setPrevToCoin?.(selectedCurrency.symbol.toLowerCase())

            // Update URL with search param
            const params = new URLSearchParams(searchParams.toString())
            params.set('to', selectedCurrency.symbol.toLowerCase())

            // Only update URL if different from current
            if (toParam?.toLowerCase() !== selectedCurrency.symbol.toLowerCase()) {
                const url = fromCoin
                    ? `${ROUTES.convert(fromCoin)}?${params.toString()}`
                    : `${ROUTES.convert()}?${params.toString()}`

                router.push(url, { scroll: false })
            }
        }

    }, [selectedCurrency, side])

    // Filter with memoization
    const filteredCurrencies = useMemo(() => {
        if (!currenciesListData?.currencies) return []
        if (!searchTerm) return currenciesListData.currencies

        const term = searchTerm.toLowerCase()
        return currenciesListData.currencies.filter(
            (currency) =>
                currency.symbol.toLowerCase().includes(term) ||
                currency.name.toLowerCase().includes(term)
        )
    }, [currenciesListData, searchTerm])

    // Handle currency selection from modal
    const handleCurrencySelect = (currency?: ConvertCurrencyT) => {
        console.log('CurrencyModal: Manual selection', { side, symbol: currency?.symbol })
        setSelectedCurrency(currency)
        disclosure.onClose()
    }

    return (
        <>
            {isLoading ? (
                <Skeleton className='h-12 rounded-small w-full' />
            ) : (
                <SearchModal
                    {...disclosure}
                    modalTitle={side === 'FROM' ? t('from') : t('to')}
                    label={
                        selectedCurrency ? (
                            <CurrencyDisplay
                                SymbolURL={selectedCurrency.iconUrl}
                                currencyName={selectedCurrency.name}
                                symbol={selectedCurrency.symbol}
                                variants="withName"
                                direction="column"
                            />
                        ) : (
                            <div className="text-start text-divider">
                                {t('common:select', { item: t('common:currency') })}
                            </div>
                        )
                    }
                    fullWidth
                    size="lg"
                    onSearch={setSearchTerm}
                    variant='light'
                    buttonClassName='w-fit shrink-0'
                >
                    <ContentSectionWrapper
                        title={!searchTerm ? t('common:list', { item: t('common:currencies') }) : undefined}
                    >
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
                                        <span className='text-sm-semibold'>
                                            {currency.available ? formatWithCommas(currency.available) :'- -'}
                                        </span>
                                        <span className='text-xs text-foreground-400'>
                                            $ {currency.fiatBalance ? formatWithCommas(currency.fiatBalance) : '- -'}
                                        </span>
                                    </div>
                                </div>
                            )}
                            onSelect={({ item: currency }) => handleCurrencySelect(currency)}
                            emptyMessage={t('common:noCurrenciesFound')}
                        />
                    </ContentSectionWrapper>
                </SearchModal>
            )}
        </>
    )
}