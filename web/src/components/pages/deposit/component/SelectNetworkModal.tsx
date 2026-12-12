'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { Skeleton, useDisclosure } from '@heroui/react'
import CurrencyDisplay from '@/components/elements/CurrencyDisplay'
import { SearchModal } from './SearchModal'
import { SelectableList } from './SelectableList'
import useGetAllNetworksQuery, { NetworkT } from '@/queries/public/useGetAllNetworksQuery'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { NetworkDetails } from './NetworkDetails'
import { useWithdrawStore } from '../../withdrawal/hooks/useWithdrawStore'

export const SelectNetworkModal = () => {
    const { setValue, watch } = useFormContext()
    const {setFee, setMinWithdraw, setRequiredMemo, setSupportsMemo, setPrecision} = useWithdrawStore()
    const selectedCurrencySymbol = watch('currencySymbol') // read current value from form
    const { data: networkListData, isLoading } = useGetAllNetworksQuery(selectedCurrencySymbol)
    const [selectedNetwork, setSelectedNetwork] = useState<NetworkT>()
    const [searchTerm, setSearchTerm] = useState('')

    const disclosure = useDisclosure()

    const {t} = useTranslation()

    const filteredNetwork = useMemo(() => {
        if (!networkListData?.networks) return []
        if (!searchTerm) return networkListData.networks.filter((network) => network.symbol !== 'INTERNAL')

        return networkListData.networks.filter(
            (network) =>
                network.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                network.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [networkListData, searchTerm])

    useEffect(() => {
        if (!selectedCurrencySymbol) return
        setSelectedNetwork(undefined)
    }, [selectedCurrencySymbol, setValue])

    useEffect(() => {
        if (!selectedNetwork) return
        setValue('networkSymbol', selectedNetwork.symbol)
        setFee(selectedNetwork.feeWithdraw)
        setMinWithdraw(selectedNetwork.minimumWithdraw)
        setRequiredMemo(selectedNetwork.requiredMemo)
        setSupportsMemo(selectedNetwork.supportsMemo)
        setPrecision(selectedNetwork.precision)
    }, [selectedNetwork, setValue])

    return (
        <>
            {
                isLoading
                    ?
                    <Skeleton className='h-12 rounded-small w-full' />
                    :
                    <SearchModal
                        {...disclosure}
                        isDisabled={!selectedCurrencySymbol}
                        modalTitle={t('common:select', {item: t('spot:network')})}
                        label={
                            selectedNetwork ? (
                                <CurrencyDisplay
                                    isSymbolIcon={false}
                                    currencyName={selectedNetwork?.name}
                                    symbol={selectedNetwork?.symbol}
                                    variants="withName"
                                    direction="column"
                                />
                            ) : (
                                <div className="text-start text-content4">{t('common:select', {item: t('spot:network')})}</div>
                            )
                        }
                        fullWidth
                        size="lg"
                        onSearch={(v) => setSearchTerm(v)}
                    >
                        <SelectableList
                            items={filteredNetwork}
                            keyProp="symbol"
                            selectedValue={selectedNetwork?.symbol}
                            display={(network) => (
                                <div className='flex items-center justify-between direction-ltr'>
                                    <CurrencyDisplay
                                        isSymbolIcon={false}
                                        symbol={network.symbol}
                                        currencyName={network.name}
                                        variants="withName"
                                        direction="column"
                                    />
                                    <NetworkDetails network={network}/>
                                </div>
                            )}
                            onSelect={({ item: network }) => {
                                setSelectedNetwork(network)
                                disclosure.onClose()
                            }}
                        />
                    </SearchModal >
            }
        </>
    )
}