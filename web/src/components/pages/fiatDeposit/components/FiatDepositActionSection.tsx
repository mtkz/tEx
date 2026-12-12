'use client'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { StepPrograssBox } from '../../deposit/component/StepPrograssBox'
import { SelectFromCardModal } from './SelectFromCardModal'
import useFiatDepositStore from '../hooks/fiatDepositStore'
import { DestinationBankWrapper } from './DestinationBankWrapper'
import { FiatDepositRouteT } from '@/utils/routes'
import { SelectCompanyBankModal } from './SelectCompanyBankModal'

interface FiatDepositActionSectionProps {
    depositType: FiatDepositRouteT
}

export const FiatDepositActionSection: React.FC<FiatDepositActionSectionProps> = ({ depositType }) => {

    const { t } = useTranslation('dashboard')

    const { companyBankInfo, fromValue } = useFiatDepositStore()

    return (
        <div className='basis-full mdDesktop:basis-[600px] flex flex-col gap-8 ltr:pl-16 rtl:pr-16'>
            <StepPrograssBox title={t('from')} isCurrent={!fromValue} isPassed={!!fromValue} stepNumber={1}>
                <SelectFromCardModal />
            </StepPrograssBox>
            <StepPrograssBox title={depositType !== 'account-to-account' ? t('to') : t('destinationBank')} isCurrent={!companyBankInfo?.bank.enName || !fromValue} isPassed={(!!companyBankInfo?.bank.enName && !!fromValue)} isLastStep={depositType === 'account-to-account'} stepNumber={2}>
                <SelectCompanyBankModal />
                {depositType === 'account-to-account' && ((!!companyBankInfo?.bank.enName && !!fromValue) && <DestinationBankWrapper />)}
            </StepPrograssBox>

            {
                depositType !== 'account-to-account'
                &&
                <StepPrograssBox title={t(`destinationBank`)} isCurrent={false} isPassed={(!!companyBankInfo?.bank.enName && !!fromValue)} isLastStep stepNumber={3}>
                    {(!!companyBankInfo?.bank.enName && !!fromValue) && <DestinationBankWrapper />}
                </StepPrograssBox>
            }
        </div>
    )
}