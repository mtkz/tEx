'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { CustomCard } from '@/components/elements/CustomCard'
import HistoryTableBody from '@/components/fragments/customHistoryTable/HistoryTable'
import { DEPOSIT_TABLE_COLUMNS, FIAT_DEPOSIT_TABLE_COLUMNS, FIAT_WITHDRAW_TABLE_COLUMNS, WITHDRAW_TABLE_COLUMNS } from '@/constants/tableHeader'
import { useDepositsQuery, useWithdrawalsQuery } from '@/queries'
import { Transaction } from '@/queries/dashboard/walletQuery'
import { ROUTES } from '@/utils/routes'
import { ColumnsType, TableDataRow } from '@/utils/types'
import { CardBody, CardHeader } from '@heroui/react'
import { Icon } from '@iconify/react/dist/iconify.js'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

const PER_PAGE = 5

export type CurrencyTypeT = 'Fiat' | 'Crypto'

interface RecentTransactionHistoryTableProps {
    transactionType: 'withdrawal' | 'deposit',
    currencyType: CurrencyTypeT
}

export const RecentTransactionHistoryTable: React.FC<RecentTransactionHistoryTableProps> = ({ currencyType, transactionType }) => {

    const { t } = useTranslation('dashboard')

    const [tableData, setTableData] = useState<Transaction[]>([])
    const [columnConf , setColumnConf] = useState<ColumnsType[]>([])

    const { data: depositsData, isLoading: isDepositLoading } = useDepositsQuery({ perPage: PER_PAGE, currency_type: currencyType }, transactionType === 'deposit')
    const { data: withdrawalsData, isLoading: isWithdrawalLoading } = useWithdrawalsQuery({ perPage: PER_PAGE, currency_type: currencyType }, transactionType === 'withdrawal')

    useEffect(() => {
        const data = transactionType === 'deposit' ? depositsData?.deposits : withdrawalsData?.withdraws
        setTableData(data ?? [])
    }, [withdrawalsData, depositsData])

    useEffect(() => {
        if(transactionType === 'deposit'){
            setColumnConf(currencyType.toLowerCase() === 'crypto' ? DEPOSIT_TABLE_COLUMNS : FIAT_DEPOSIT_TABLE_COLUMNS)
            return
        }else{
            setColumnConf(currencyType.toLowerCase() === 'crypto' ? WITHDRAW_TABLE_COLUMNS : FIAT_WITHDRAW_TABLE_COLUMNS)
        }
    }, [currencyType, transactionType])

    useEffect(() => {console.log('tableData', tableData)}, [tableData])

    return (
        <CustomCard className='overflow-auto'>
            <CardHeader className='justify-between gap-6 px-4'>
                <div className='text-xl-medium'>{t(`recentHistoryTitle.${transactionType}.${currencyType.toLowerCase()}`)}</div>
                <CustomButton as={Link} href={ROUTES.walletHistory(transactionType)} variant='light' className='hover:text-primary' endContent={<Icon className='rtl:rotate-180' icon={'solar:alt-arrow-right-outline'} />}>
                    {t('history')}
                </CustomButton>
            </CardHeader>
            <CardBody className='px-4'>
                <HistoryTableBody
                    columns={columnConf as ColumnsType[]}
                    tableData={tableData as unknown as TableDataRow[]}
                    isLoading={isDepositLoading || isWithdrawalLoading}
                    route={transactionType === 'deposit' ? 'DEPOSIT' : 'WITHDRAW'}
                    classNames={{
                        th: "bg-default-surface",
                        base: "overflow-hidden"
                    }}
                />
            </CardBody>
        </CustomCard>
    )
}
