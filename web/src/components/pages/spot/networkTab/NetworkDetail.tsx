import HistoryTableBody from '@/components/fragments/customHistoryTable/HistoryTable'
import { SPOT_NETWORK_TABLE_COLUMNS } from '@/constants/tableHeader'
import React, { useMemo } from 'react'
import { ColumnsType, TableDataRow } from '@/utils/types'
import CurrencyDisplay from '@/components/elements/CurrencyDisplay'
import { useTranslation } from 'react-i18next'
import { CurrencyNetworksResponseT } from './useNetworkQuery'

interface NetworkDetailProps {
    data: CurrencyNetworksResponseT | undefined,
    isLoading: boolean,
    symbol: string
}

const NetworkDetail = ({ data, isLoading, symbol }: NetworkDetailProps) => {

    const { t } = useTranslation('spot')

    const filteredData = useMemo(() => {
        return data?.networks?.filter((item) => item.symbol !== 'INTERNAL') ?? []
    }, [data])

    return (
        <div className='flex flex-col gap-4 max-lg:w-full'>
            <div className='flex items-center gap-1'>
                <CurrencyDisplay symbol={symbol} SymbolURL={data?.currency.iconUrl} />
                <div className='text-xs text-content4-foreground flex gap-0.5'>(<span>{filteredData?.length}</span> <span>{t(`network`)})</span></div>
            </div>
            <HistoryTableBody
                columns={SPOT_NETWORK_TABLE_COLUMNS as ColumnsType[]}
                tableData={filteredData as unknown as TableDataRow[]}
                isLoading={isLoading}
                route={'NETWORK-TAB'}
                headerStyle='none'
                classNames={{
                    td: "h-0 py-0.5"
                }}
            />
        </div>
    )
}

export default NetworkDetail