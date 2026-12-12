'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import RecordData from '@/components/elements/RecordData'
import { WithdrawResponseT } from '@/queries/dashboard/withdrawQuery'
import moment from 'moment'
import React from 'react'
import { useTranslation } from 'react-i18next'

interface FiatWithdrawDetailsProps {
    data: WithdrawResponseT
}

export const FiatWithdrawDetails: React.FC<FiatWithdrawDetailsProps> = ({ data }) => {

    const {t} = useTranslation('dashboard')

    return (
        <>

            <RecordData
                label={t("iban")}
                value={data.to}
                isActionBox
            />

            <RecordData
                label={t("receivedAmount")}
                isSlot
                slot={
                    <div className="flex gap-1 rtl:flex-row-reverse">
                        <span>{data.finalAmount}</span>
                        <span>{data.currency.symbol}</span>
                    </div>
                }
            />

            <RecordData
                label={t("transferFee")}
                isSlot
                slot={
                    <div className="flex gap-1 rtl:flex-row-reverse">
                        <span>{data.currency.feeWithdraw}</span>
                        <span>{data.currency.symbol}</span>
                    </div>
                }
            />

            <RecordData
                label={t("date")}
                value={moment
                    .unix(+data.createdAt)
                    .local()
                    .format("YYYY-MM-DD HH:mm:ss")}
            />

            <RecordData
                label={t('transactionDetails')}
                isSlot
                slot={
                    <CustomButton size='md' color='primary' variant='light'>
                        {t('review')}
                    </CustomButton>
                }
            />
        </>
    )
}
