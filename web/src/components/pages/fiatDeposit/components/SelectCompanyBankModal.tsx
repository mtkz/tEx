'use client'
import React, { useEffect, useState } from 'react'
import { Alert, Skeleton, useDisclosure } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { SearchModal } from '../../deposit/component/SearchModal'
import { SelectableList } from '../../deposit/component/SelectableList'
import useFiatDepositStore from '../hooks/fiatDepositStore'
import { BankDataDisplay } from '../../fiatWithdraw/components/BankDataDisplay'
import useGetCompanyBankQuery, { CompanyBankDetailT } from '@/queries/dashboard/useGetCompanyBankQuery'
import { useParams } from 'next/navigation'
import { FiatDepositRouteT } from '@/utils/routes'
import { FiatDepositActiveForT } from '@/queries/user/useGetUserBankInfoQuery'
import { cn } from '@/lib/utils'

export const SelectCompanyBankModal = () => {

    const params = useParams<{ depositType: FiatDepositRouteT }>()

    const { data: bankInfoData, isLoading } = useGetCompanyBankQuery({ activeFor: params.depositType.replaceAll('-', '_') as FiatDepositActiveForT })
    const [selectedBank, setSelectedBank] = useState<CompanyBankDetailT>()
    const { setCompanyBankInfo, fromValue, setCompanyBanksList } = useFiatDepositStore()

    const disclosure = useDisclosure()

    const { t } = useTranslation('dashboard')

    useEffect(() => {
        if (params.depositType === 'account-to-account') {
            const companyBanksProps =  bankInfoData?.banks.map((bank) => bank.bank)
            setCompanyBanksList(companyBanksProps)
            if (fromValue) {
                const foundedBank = bankInfoData?.banks.find((bank) => bank.bank.enName === fromValue)
                setSelectedBank(foundedBank)
            }
        }
    }, [params.depositType, fromValue, bankInfoData?.banks])

    useEffect(() => {
        setCompanyBankInfo({
            accountNumber: selectedBank?.accountNumber || '',
            bank: selectedBank?.bank || { enName: '', faName: '', iconUrl: '' },
            cardNumber: selectedBank?.cardNumber || '',
            enBelongTo: selectedBank?.enBelongTo || '',
            enFor: selectedBank?.enFor || '',
            faBelongTo: selectedBank?.faBelongTo || '',
            faFor: selectedBank?.faFor || '',
            iban: selectedBank?.iban || ''
        })
    }, [selectedBank])

    return (
        <div className={cn('flex flex-col gap-2', params.depositType === 'account-to-account' && 'hidden')}>
            {
                isLoading
                    ?
                    <>
                        <Skeleton className='h-12 rounded-small w-full' />
                    </>
                    :

                    <SearchModal
                        {...disclosure}
                        modalTitle={t('common:select', { item: t('toCard') })}
                        label={
                            selectedBank ? (
                                <BankDataDisplay
                                    bankName={{ enName: selectedBank.bank.enName, faName: selectedBank.bank.faName }}
                                    bankIcon={selectedBank.bank.iconUrl}
                                />
                            ) : (
                                <div className="text-start text-divider">{t('common:select', { item: t('toCard') })}</div>
                            )
                        }
                        fullWidth
                        size="lg"
                        isNoSearch
                    >
                        <Alert color='warning'>{t('fiatDepositModal.toCardAlert')}</Alert>
                        <SelectableList
                            items={bankInfoData?.banks || []}
                            keyProp="id"
                            selectedValue={selectedBank?.id}
                            display={(card) => (
                                <BankDataDisplay
                                    bankName={{ enName: card.bank.enName, faName: card.bank.faName }}
                                    bankIcon={card.bank.iconUrl}
                                />
                            )}
                            onSelect={({ item: card }) => {
                                setSelectedBank(card)
                                disclosure.onClose()
                            }}
                        />
                    </SearchModal >
            }
        </div>
    )
}