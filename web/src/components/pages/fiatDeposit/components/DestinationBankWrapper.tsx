'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import Image from 'next/image'
import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatBankValue } from '@/utils/formatBankValue'
import useFiatDepositStore from '../hooks/fiatDepositStore'
import { useParams } from 'next/navigation'
import { FiatDepositRouteT } from '@/utils/routes'
import RecordData from '@/components/elements/RecordData'
import { DestinationCopyBtn } from './DestinationCopyBtn'
import { BankDataDisplay } from '../../fiatWithdraw/components/BankDataDisplay'

enum DEPOSIT_TYPE {
  Card = 'cardNumber',
  VerifiedDeposit = 'iban',
  Account = 'accountNumber'
} 

export const DestinationBankWrapper = () => {

  const [depositType, setDepositType] = useState('')

  const { companyBankInfo: { bank, cardNumber, iban, accountNumber, enBelongTo, faBelongTo, enFor, faFor }, userInfoData } = useFiatDepositStore()

  const { t, i18n } = useTranslation('dashboard');
  const currentLocale = i18n.language;

  const params = useParams<{ depositType: FiatDepositRouteT }>()

  useEffect(() => {
    switch(params.depositType) {
      case 'account-to-account':
        setDepositType(DEPOSIT_TYPE.Account)
        break
      case 'verified-deposit':
        setDepositType(DEPOSIT_TYPE.VerifiedDeposit)
        break
      case 'card-to-card':
        setDepositType(DEPOSIT_TYPE.Card)
        break
      default:
        setDepositType(DEPOSIT_TYPE.Card)
    }
  } , [params.depositType])

  return (
    <div className='space-y-4'>
      <div className='space-y-1'>
        {
          depositType === DEPOSIT_TYPE.VerifiedDeposit &&
          <CustomCard className='bg-default-surface min-h-fit p-3'>
            <RecordData orientation='col' label={t('depositId')} value={userInfoData?.nationalId} isActionBox styles={{ innerWrapper: 'justify-normal' }} />
          </CustomCard>
        }
        <CustomCard className='bg-default-surface relative min-h-fit p-3 gap-2'>
          <Image src={bank.iconUrl} alt='watermark' height={194} width={152} className='ltr:-right-10 rtl:-left-10 absolute opacity-10 blur-[1px] top-1/2 -translate-y-1/2' />
          {depositType === DEPOSIT_TYPE.Account && <BankDataDisplay bankIcon={bank.iconUrl} bankName={{enName: bank.enName, faName: bank.faName}}/>}
          {depositType === DEPOSIT_TYPE.Card && <RecordData orientation='col' label={t('destinationCard')} value={formatBankValue(cardNumber, 'card')} copyTextValue={cardNumber} isActionBox styles={{ innerWrapper: 'justify-normal', textValue: 'direction-ltr' }} />}
          {depositType === DEPOSIT_TYPE.VerifiedDeposit && <RecordData orientation='col' label={t('destinationIban')} value={formatBankValue(iban, 'shaba')} copyTextValue={iban} isActionBox styles={{ innerWrapper: 'justify-normal', textValue: 'direction-ltr' }} />}
          {depositType === DEPOSIT_TYPE.Account && (
            <>
              <RecordData orientation='col' label={t('destinationAccount')} value={accountNumber} isActionBox styles={{ innerWrapper: 'justify-normal', textValue: 'direction-ltr' }} />
              <RecordData orientation='col' label={t('destinationIban')} value={formatBankValue(iban, 'shaba')} copyTextValue={iban} isActionBox styles={{ innerWrapper: 'justify-normal', textValue: 'direction-ltr' }} />
            </>
          )}
          <RecordData orientation='col' label={t('belongTo')} value={currentLocale === 'fa' ? faBelongTo : enBelongTo} isActionBox styles={{ innerWrapper: 'justify-normal' }} />
          {(depositType === DEPOSIT_TYPE.VerifiedDeposit || depositType === DEPOSIT_TYPE.Account) && <RecordData orientation='col' label={t('for')} value={currentLocale === 'fa' ? faFor : enFor} isActionBox styles={{ innerWrapper: 'justify-normal' }} />}
        </CustomCard>
      </div>
      <DestinationCopyBtn label={depositType} text={depositType === DEPOSIT_TYPE.Account ? accountNumber : depositType === DEPOSIT_TYPE.VerifiedDeposit ? iban : cardNumber} />
    </div>
  )
}
