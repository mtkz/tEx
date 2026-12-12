'use client'

import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    getKeyValue,
} from "@heroui/react"
import { useTranslation } from "react-i18next"

export default function PayaScheduleTable() {

    const { t } = useTranslation('dashboard')

    const rows = [
        {
            key: "1",
            transactionTime: "18:45 → 03:45",
            payaProcessing: "03:45 → 05:45"
        },
        {
            key: "2",
            transactionTime: "03:45 → 09:45",
            payaProcessing: "09:45 → 11:45"
        },
        {
            key: "3",
            transactionTime: "09:45 → 12:45",
            payaProcessing: "12:45 → 14:45"
        },
        {
            key: "4",
            transactionTime: "12:45 → 18:45",
            payaProcessing: "18:45 → 20:45"
        },
    ]

    const columns = [
        {
            key: "transactionTime",
            label: t('payaCycleModal.table.transactionTime'),
        },
        {
            key: "payaProcessing",
            label: t('payaCycleModal.table.payaProcessingAndWalletTopUp'),
        }
    ]

    return (
        <Table aria-label="paya-table" shadow="none" classNames={{td: 'last:text-end direction-ltr first:rtl:text-end last:rtl:text-start', th: 'last:text-end', base: '[&>div]:p-0'}}>
            <TableHeader columns={columns}>
                {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
            </TableHeader>
            <TableBody items={rows}>
                {(item) => (
                    <TableRow key={item.key}>
                        {(columnKey) => <TableCell>{getKeyValue(item, columnKey)}</TableCell>}
                    </TableRow>
                )}
            </TableBody>
        </Table>
    )
}