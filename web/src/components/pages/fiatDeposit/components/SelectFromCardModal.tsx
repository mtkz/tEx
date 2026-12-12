'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { useDisclosure } from '@heroui/react'
import { Trans, useTranslation } from 'react-i18next'
import { SearchModal } from '../../deposit/component/SearchModal'
import { SelectableList } from '../../deposit/component/SelectableList'
import useGetUserBankInfoQuery, { BankCardT, FiatDepositActiveForT } from '@/queries/user/useGetUserBankInfoQuery'
import { useParams } from 'next/navigation'
import { useOnScrollLoad } from '@/hooks'
import { FiatDepositRouteT, ROUTES } from '@/utils/routes'
import { BankDataDisplay } from '../../fiatWithdraw/components/BankDataDisplay'
import { BankCard } from '../../bankInformation/components/BankCard'
import { BackCardSkelton } from '../../bankInformation/components/BackCardSkelton'
import NoDataDisplay from '@/components/elements/NoDataDisplay'
import { cn } from '@/lib/utils'
import { AddCardModal } from '../../bankInformation/components/AddCardModal'
import useFiatDepositStore from '../hooks/fiatDepositStore'
import { CustomButton } from '@/components/elements/CustomButton'
import Link from 'next/link'
import { Link as HeroLink } from '@heroui/react'
import { useBankListStore } from '../../bankInformation/hooks/useBankListStore'

const ARRAY_LENGTH = 3
const PER_PAGE = 3

export const SelectFromCardModal = () => {

    const { setPage, page } = useBankListStore()
    const [selectedCard, setSelectedCard] = useState<BankCardT>()
    const { userInfoData, setFromValue, companyBanksList } = useFiatDepositStore()
    const disclosure = useDisclosure()

    const params = useParams<{ depositType: FiatDepositRouteT }>()

    const { t, i18n } = useTranslation('dashboard')
    const CurrentLocale = i18n.language

    const {
        data: userBankCardData,
        isLoading,
        isError,
        isFetched
    } = useGetUserBankInfoQuery(
        {
            page,
            perPage: PER_PAGE,
            activeFor: params.depositType.replaceAll('-', '_') as FiatDepositActiveForT | undefined,
        },
        {
            enabled: disclosure.isOpen, // fetch only when modal is opened
        }
    )

    const { pageNumber, loadingRef, mergedData } = useOnScrollLoad<BankCardT>({
        containerElement: (disclosure.isOpen && !isLoading) ? 'card-list' : '',
        pageCount: userBankCardData?.pageCount ?? 0,
        recentDate: userBankCardData?.cards,
        searchParams: {},
        isError,
    })

    useEffect(() => {
        setPage(pageNumber)
    }, [pageNumber])

    useEffect(() => {
        setFromValue(selectedCard?.bank.enName || '')
    }, [selectedCard])

    const cardList = useMemo(() => {
        return page === 1 ? userBankCardData?.cards : mergedData
    }, [page, userBankCardData?.cards, mergedData])

    return (
        <>
            <SearchModal
                {...disclosure}
                isNoSearch
                modalTitle={t('common:select', { item: t('fromCard') })}
                label={
                    selectedCard ? (
                        <BankDataDisplay
                            bankIcon={selectedCard.bank.iconUrl}
                            bankName={{ enName: selectedCard.bank.enName, faName: selectedCard.bank.faName }}
                            cardNumber={params.depositType === 'card-to-card' ? selectedCard.number : undefined}
                            iBank={params.depositType !== 'card-to-card' ? selectedCard.iban : undefined}
                        />
                    ) : (
                        <div className="text-start text-content4">{t('common:select', { item: t('fromCard') })}</div>
                    )
                }
                fullWidth
                size="lg"
            >
                <div className='flex flex-col gap-4 p-0 justify-between min-h-fit'>
                    {
                        (!userBankCardData?.cards.length && isFetched)
                            ?
                            <div className='flex justify-center items-center w-full h-full min-h-[400px]'>
                                <NoDataDisplay width='92' height='auto' />
                            </div>
                            :
                            (!mergedData.length && isLoading) ? (
                                <div className="space-y-1 block max-h-[400px] overflow-hidden">
                                    {Array.from({ length: ARRAY_LENGTH }).map((_, index) => (
                                        <BackCardSkelton key={index} />
                                    ))}
                                </div>
                            )
                                : (

                                    <div className='space-y-1 min-h-[400px] max-h-[400px] overflow-y-auto' data-onscrollelement={'card-list'}>
                                        <SelectableList
                                            items={cardList || []}
                                            keyProp="id"
                                            selectedValue={selectedCard?.id}
                                            classNames={{ base: 'space-y-1 overflow-visible max-h-full' }}
                                            variant='boardred'
                                            display={(card) => (
                                                <div className={cn(loadingRef && 'space-y-4 bg-opacity-100')}>
                                                    <BankCard key={card.id} cardData={card} cardNumbersAlignment='start' classNames={{ header: 'py-1', body: 'py-1' }} order={params.depositType !== 'card-to-card' ? 'firstIban' : 'firstCard'} />
                                                </div>
                                            )}
                                            onSelect={({ item: card }) => {
                                                setSelectedCard(card)
                                                disclosure.onClose()
                                            }}
                                        />
                                        {loadingRef && <BackCardSkelton />}
                                    </div>
                                )
                    }
                    <div className={cn('flex flex-col gap-6', params.depositType !== 'account-to-account' && 'hidden')}>
                        <div className='flex flex-col gap-2 text-center text-foreground-400 text-sm'>
                            <span>{t('fiatDepositModal.accountToAccount.text-1')}</span>
                            <div className='[&>*]:inline'>
                                <Trans
                                    t={t}
                                    i18nKey={`fiatDepositModal.accountToAccount.text-2`}
                                    values={{ option: t('verifiedDeposit') }}
                                    components={{
                                        actionLink: <HeroLink as={Link} size='sm' href={ROUTES.fiatDeposit(CurrentLocale, 'verified-deposit')}/>
                                    }}
                                />
                            </div>
                        </div>
                        <div className='flex [&>*]:flex-1 mb-4 gap-3'>
                            {companyBanksList?.map((bank) => (
                                <BankDataDisplay key={bank.enName} bankIcon={bank.iconUrl} bankName={{enName: bank.enName, faName: bank.faName}} orientation='col' classNames={{label: 'text-foreground-400', icon: 'filter grayscale w-12 h-auto p-2 rounded-full bg-divider/10'}}/> 
                            ))}
                        </div>
                    </div>
                    <div className='flex gap-2 [&>*]:flex-1'>
                        <CustomButton variant='light' as={Link} href={ROUTES.bankInformation}>
                            {t('cardsManagement')}
                        </CustomButton>
                        <AddCardModal userInfoData={userInfoData} />
                    </div>
                </div>
            </SearchModal >
        </>
    )
}