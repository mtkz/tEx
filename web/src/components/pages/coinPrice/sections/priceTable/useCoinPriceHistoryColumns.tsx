'use client'
import { useTranslation } from "react-i18next"
import { ChangePriceChip } from "@/components/elements/ChangePriceChip"
import { AmountPair } from "@/components/elements/AmountPair"

export type CoinPriceHistoryColumnKeyT = "time" | "price" | "change"

type RowDataType = {
    time: string,
    price: string
    change: string | number
}

export const useCoinPriceHistoryColumns = (marketQuote: string) => {

    const { t } = useTranslation("coin-price")

    const columns = [
        { key: "time", label: t("time") },
        { key: "price", label: t("price") },
        { key: "change", label: t("changes") }
    ]
    const renderCell = (row: RowDataType, columnKey: CoinPriceHistoryColumnKeyT) => {

        let cell: RowDataType[CoinPriceHistoryColumnKeyT] | undefined
        if (
            columnKey === "time" ||
            columnKey === "price" ||
            columnKey === "change"

        ) {
            cell = row[columnKey]
        }

        switch (columnKey) {
            case "time": {
                return t(`coinPriceHistorySection.timeRange.${cell}`)
            }
            case "price": {
                return (
                    <AmountPair amountPair={{ amount: cell as string || '- -', currencySymbol: marketQuote }} className='text-sm justify-center' />
                )
            }
            case "change": {
                return (
                    <ChangePriceChip
                        chipProps={{
                            variant: 'light',
                            classNames: { content: 'text-sm' }
                        }}
                        priceProps={{
                            preCalculatedChange: cell
                        }}
                    />
                )
            }
            default:
                return cell || '- -'
        }
    }

    return { columns, renderCell }
}