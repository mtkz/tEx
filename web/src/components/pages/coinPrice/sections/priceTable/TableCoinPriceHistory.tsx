'use client'
import React, { useMemo } from 'react'
import {
    Table,
    TableBody,
    TableCell,
    TableColumn,
    TableHeader,
    TableRow,
} from "@heroui/react";
import { CoinPriceHistoryColumnKeyT, useCoinPriceHistoryColumns } from './useCoinPriceHistoryColumns';
import { CoinPriceResponseT } from '@/queries/public/useGetCoinPriceQuery';
import { getBaseAndQuoteFromPair } from '@/utils';

type CoinPriceHistoryDataT = Partial<CoinPriceResponseT>

interface TableCoinPriceHistoryProps {
    coinPriceHistoryData?: CoinPriceHistoryDataT
}

export const TableCoinPriceHistory: React.FC<TableCoinPriceHistoryProps> = ({ coinPriceHistoryData }) => {

    const {quote} = getBaseAndQuoteFromPair(coinPriceHistoryData?.market || '')

    const { columns, renderCell } = useCoinPriceHistoryColumns(quote);

    const historyTimeData = useMemo(() => {

        const closePrice = coinPriceHistoryData?.close || ''
        const openTodayPrice = coinPriceHistoryData?.open || ''

        const modifiedTimeRange = {
            today: closePrice,
            open7: coinPriceHistoryData?.Open7,
            open30: coinPriceHistoryData?.Open30,
            open90: coinPriceHistoryData?.Open90,
            open365: coinPriceHistoryData?.Open365,
        }

        return Object.entries(modifiedTimeRange).map(([key, value]) => ({
            time: key,
            price: value || '',
            change: !value ? '' : key === 'today' 
                ? ((Number(closePrice) - Number(openTodayPrice)) / Number(openTodayPrice)) * 100
                : ((Number(closePrice) - Number(value)) / Number(value)) * 100
        }));

    }, [coinPriceHistoryData])

    return (
        <Table
            removeWrapper
            classNames={{
                th: "[&:nth-child(2)]:text-center last:text-end bg-content1",
                td: "last:text-end"
            }}
        >
            <TableHeader>
                {columns.map((column) => (
                    <TableColumn key={column.key}>{column.label}</TableColumn>
                ))}
            </TableHeader>
            <TableBody>
                {historyTimeData.map((row) => (
                    <TableRow key={row.time}>
                        {(columnKey) => {
                            return (
                                <TableCell>
                                    {renderCell(row, columnKey as CoinPriceHistoryColumnKeyT)}
                                </TableCell>
                            );
                        }}
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}
