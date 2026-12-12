'use client'
import RecordData from '@/components/elements/RecordData'
import { WithdrawResponseT } from '@/queries/dashboard/withdrawQuery'
import moment from 'moment'
import React from 'react'
import { useTranslation } from 'react-i18next'

interface CryptoWithdrawDetailsProps {
    data: WithdrawResponseT
}

export const CryptoWithdrawDetails: React.FC<CryptoWithdrawDetailsProps> = ({ data }) => {

    const {t} = useTranslation('dashboard')

    return (
        <>
            <RecordData
                label={t("transfer-network")}
                value={data.currency.networkSymbol}
            />

            <RecordData
                label={t("address")}
                value={data.to}
                isActionBox
            />

            <RecordData label={t("transaction-hash")} value={""} />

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
                label={t("network-fee")}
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

            <RecordData label={t("type")} value={data.currency.networkSymbol === 'INTERNAL' ? t('internalTransfer') : t('onChainTransfer')} />

            <RecordData label={t("remark")} value={data.remark} />
        </>
    )
}
