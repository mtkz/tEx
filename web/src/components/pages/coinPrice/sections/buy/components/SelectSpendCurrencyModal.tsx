'use client'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Skeleton, useDisclosure } from '@heroui/react'
import CurrencyDisplay from '@/components/elements/CurrencyDisplay'
import { useTranslation } from 'react-i18next'
import { useParams } from 'next/navigation'
import useGetCurrenciesQuery, { ConvertCurrencyT } from '@/queries/convert/useGetCurrenciesQuery'
import { SearchModal } from '@/components/pages/deposit/component/SearchModal'
import { ContentSectionWrapper } from '@/components/pages/deposit/component/ContentSectionWrapper'
import { SelectableList } from '@/components/pages/deposit/component/SelectableList'
import { useBuyCoinPriceStore } from '../store/useBuyCoinPriceStore'

export const SelectSpendCurrencyModal = () => {

    const isFirstMountRef = useRef(true)

    const { coin_symbol } = useParams<{ coin_symbol: string }>()

    const {
        setBuyCoinSymbol,
        setSpendCoinSymbol,
        setFromMaximum,
        setFromMinimum,
        setFromPrecision,
        setToMaximum,
        setToMinimum,
        setToPrecision,
        prevToCoin
    } = useBuyCoinPriceStore()

    const { data: currenciesListData, isLoading } = useGetCurrenciesQuery({symbol: coin_symbol})
    const [selectedCurrency, setSelectedCurrency] = useState<ConvertCurrencyT>()
    const [searchTerm, setSearchTerm] = useState('')

    const disclosure = useDisclosure()

    const { fromCoin } = useParams()

    const { t } = useTranslation('convert')

    const filteredCurrencies = useMemo(() => {
        if (!currenciesListData?.currencies) return []
        if (!searchTerm) return currenciesListData.currencies

        return currenciesListData.currencies.filter(
            (currency) =>
                currency.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                currency.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [currenciesListData, searchTerm])

    useEffect(() => {
        const currencies = currenciesListData?.currencies
        if (!currencies || currencies.length === 0) return

        if (isFirstMountRef.current) {
            isFirstMountRef.current = false
            setSelectedCurrency(currencies[0])
        } else {
            const foundCurrency = currencies.find(
                (currency) => currency.symbol === prevToCoin
            )
            setSelectedCurrency(foundCurrency)
        }
        return

    }, [currenciesListData?.currencies, fromCoin])


    useEffect(() => {
        if (!selectedCurrency) return
        setBuyCoinSymbol(coin_symbol)
        setSpendCoinSymbol(selectedCurrency.symbol)
        if (selectedCurrency.market?.qoute === selectedCurrency.symbol) {
            setFromMaximum(selectedCurrency.market.quantityConvertMaximum)
            setFromMinimum(selectedCurrency.market.quantityConvertMinimum)
            setFromPrecision(selectedCurrency.market.quantityPrecision)
            setToMaximum(selectedCurrency.market.priceConvertMaximum)
            setToMinimum(selectedCurrency.market.priceConvertMinimum)
            setToPrecision(selectedCurrency.market.pricePrecision)
        }

    }, [selectedCurrency])

    return (
        <>
            {
                isLoading
                    ?
                    <>
                        <Skeleton className='h-12 rounded-small w-full' />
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
                                        symbol={selectedCurrency?.symbol}
                                        direction="column"
                                    />
                                ) : (
                                    <div className="text-start text-divider">{t('common:select', { item: t('common:currency') })}</div>
                                )
                            }
                            fullWidth
                            size="lg"
                            onSearch={(v) => setSearchTerm(v)}
                            variant='light'
                            buttonClassName='w-fit shrink-0 p-0 w-full [&>div]:w-fit gap-1'
                        >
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
                        </SearchModal >
                    </>
            }
        </>
    )
}