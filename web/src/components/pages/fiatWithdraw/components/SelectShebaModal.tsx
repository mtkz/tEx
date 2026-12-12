'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { Chip, useDisclosure } from '@heroui/react'
import { Controller, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { SearchModal } from '../../deposit/component/SearchModal'
import { SelectableList } from '../../deposit/component/SelectableList'
import useGetUserBankInfoQuery, { BankCardT } from '@/queries/user/useGetUserBankInfoQuery'
import { BankDataDisplay } from './BankDataDisplay'
import { formatBankValue } from '@/utils/formatBankValue'
import { FiatWithdrawSchemaT } from '../schema/fiatWithdrawSchema'
import { useFiatWithdrawStore } from '../hooks/useWithdrawStore'
import { useOnScrollLoad } from '@/hooks'
import NoDataDisplay from '@/components/elements/NoDataDisplay'
import { IbanSingleItemSkelton } from './IbanSingleItemSkelton'
import { AddCardModal } from '../../bankInformation/components/AddCardModal'

const PER_PAGE = 10
const ARRAY_LENGTH = 10

export const SelectShebaModal = () => {

    const [page, setPage] = useState(1)
    const { setValue, control } = useFormContext<FiatWithdrawSchemaT>()
    const disclosure = useDisclosure()

    const { data: bankInfoData, isLoading, isError, isFetched } = useGetUserBankInfoQuery(
        { page, perPage: PER_PAGE },
        {
            enabled: disclosure.isOpen, // fetch only when modal is opened
        })
    const [selectedCard, setSelectedCard] = useState<BankCardT>()
    // const [searchTerm, setSearchTerm] = useState('')
    const { setCardInfo, userInfoData } = useFiatWithdrawStore()
    const { t } = useTranslation()

    const { pageNumber, loadingRef, mergedData } = useOnScrollLoad<BankCardT>({
        containerElement: (disclosure.isOpen && !isLoading) ? 'iban-list' : '',
        pageCount: bankInfoData?.pageCount ?? 0,
        recentDate: bankInfoData?.cards,
        searchParams: {},
        isError,
    })

    useEffect(() => {
        setPage(pageNumber)
    }, [pageNumber])

    const ibanList = useMemo(() => {
        return page === 1 ? bankInfoData?.cards : mergedData
    }, [page, bankInfoData?.cards, mergedData])

    // const filteredIbans = useMemo(() => {
    //     if (!ibanList) return []
    //     if (!searchTerm) return ibanList

    //     return ibanList.filter(
    //         (Sheba) =>
    //             Sheba.iban.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //             Sheba.bank.enName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //             Sheba.bank.faName.toLowerCase().includes(searchTerm.toLowerCase())
    //     )
    // }, [ibanList, searchTerm])

    useEffect(() => {
        if (!selectedCard) return
        setValue('to', selectedCard.id, { shouldValidate: true })
        setCardInfo({
            bank: {
                enName: selectedCard.bank.enName,
                faName: selectedCard.bank.faName
            },
            bankIcon: selectedCard.bank.iconUrl,
            iban: selectedCard.iban
        })
    }, [selectedCard])

    return (
        <div className='flex flex-col gap-2'>
            <>
                <Controller control={control} name='to'
                    render={({ fieldState: { error } }) => (
                        <SearchModal
                            isNoSearch
                            {...disclosure}
                            modalTitle={t('common:select', { item: t('common:sheba') })}
                            label={
                                selectedCard ? (
                                    <BankDataDisplay
                                        bankName={{ enName: selectedCard.bank.enName, faName: selectedCard.bank.faName }}
                                        bankIcon={selectedCard.bank.iconUrl}
                                        iBank={selectedCard.iban}
                                    />
                                ) : (
                                    <div className="text-start text-divider">{t('common:select', { item: t('common:sheba') })}</div>
                                )
                            }
                            fullWidth
                            size="lg"
                            // onSearch={(v) => setSearchTerm(v)}
                            isInvalid={!!error}
                            errorMsg={t(`${error?.message}`)}

                        >
                            <div className='flex flex-col gap-4 p-0 justify-between min-h-fit'>
                                {
                                    (!bankInfoData?.cards.length && isFetched)
                                        ?
                                        <div className='flex justify-center items-center w-full h-full min-h-[400px]'>
                                            <NoDataDisplay width='92' height='auto' />
                                        </div>
                                        :
                                        (!mergedData.length && isLoading) ? (
                                            <div className="space-y-6 block max-h-[400px] overflow-hidden">
                                                {Array.from({ length: ARRAY_LENGTH }).map((_, index) => (
                                                    <IbanSingleItemSkelton key={index} />
                                                ))}
                                            </div>
                                        )
                                            : (
                                                <div className='space-y-1 min-h-[400px] max-h-[400px] overflow-y-auto' data-onscrollelement={'iban-list'}>
                                                    <SelectableList
                                                        items={ibanList ?? []}
                                                        keyProp="id"
                                                        selectedValue={selectedCard?.id}
                                                        classNames={{ base: 'space-y-1 overflow-visible max-h-full' }}
                                                        display={(card) => (
                                                            <div className='flex items-center justify-between'>
                                                                <div className='flex items-center gap-2'>
                                                                    <BankDataDisplay
                                                                        bankName={{ enName: card.bank.enName, faName: card.bank.faName }}
                                                                        bankIcon={card.bank.iconUrl}
                                                                    />
                                                                    <Chip size='sm' color='success' variant='flat' classNames={{ content: 'p-1' }}>{t('user:verified')}</Chip>
                                                                </div>
                                                                <span className='text-sm-medium'>{formatBankValue(card.iban, 'shaba')}</span>
                                                            </div>
                                                        )}
                                                        onSelect={({ item: card }) => {
                                                            setSelectedCard(card)
                                                            disclosure.onClose()
                                                        }}
                                                    />
                                                    {loadingRef && <IbanSingleItemSkelton />}
                                                </div>
                                            )
                                }
                                <AddCardModal userInfoData={userInfoData} />
                            </div>
                        </SearchModal >
                    )}
                >
                </Controller>
            </>
        </div>
    )
}