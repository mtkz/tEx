'use client'

import { CustomButton } from "@/components/elements/CustomButton"
import { ModifiedTicker } from "@/components/pages/markets/hooks/useFilterMarkets"
import { formatWithCommas, getBaseAndQuoteFromPair } from "@/utils"
import { ROUTES } from "@/utils/routes"
import classNames from "classnames"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { SvgRenderer } from "./SvgRenderer"
import Image from "next/image"

export type LiveCoinPriceColumnKeyT = 'market' | 'close' | 'change' | 'chart'

export const useLiveCoinPriceColumns = () => {

    const { t } = useTranslation("markets")

    const columns = [
        { key: "market", label: t("currency"), isSortable: true },
        { key: "close", label: t("price"), isSortable: true },
        { key: "change", label: t("change"), isSortable: true },
        { key: "chart", label: t("weeklyChart"), isSortable: false },
        { key: "action", label: '', isSortable: false },
    ]
    // Accept columnKey as string to allow custom columns like "action"
    const renderCell = (row: ModifiedTicker, columnKey: LiveCoinPriceColumnKeyT | 'action') => {
        if (columnKey === "action") {
            return (
                <CustomButton as={Link} href={ROUTES.spotTrade(row.market)} variant="bordered">
                    {t('buyAndsell')}
                </CustomButton>
            )
        }

        let cell: ModifiedTicker[LiveCoinPriceColumnKeyT] | undefined
        if (
            columnKey === "market" ||
            columnKey === "close" ||
            columnKey === "change" ||
            columnKey === "chart" ||
            columnKey === "action"
        ) {
            cell = row[columnKey]
        }

        switch (columnKey) {
            case "market": {
                const marketStr = cell as string
                const { base } = getBaseAndQuoteFromPair(marketStr)
                return (
                    <Link href={ROUTES.coinPrice(base)} className="flex items-center gap-2">
                        <Image src={row.iconUrl} alt={row.market} width={24} height={24} className="rounded-full" />
                        <div className="flex gap-1 items-center">
                            <span className="text-sm !font-semibold">{base}</span>
                            <span className="text-xs text-content4-foreground">{row.baseName}</span>
                        </div>
                    </Link>
                )
            }
            case "close": {
                const marketStr = row.market
                const { quote } = getBaseAndQuoteFromPair(marketStr)
                return (
                    <div className="flex gap-1 rtl:flex-row-reverse rtl:justify-end">
                        <span className="text-sm !font-semibold">
                            {cell ? formatWithCommas(cell as string) : ""}
                        </span>

                        <span className="text-sm text-content4-foreground">
                            {quote}
                        </span>
                    </div>
                )
            }

            case "change": {
                const change = ((Number(row.close) - Number(row.open)) / Number(row.open)) * 100;
                return (
                    <div
                        className={classNames("text-sm flex direction-ltr rtl:flex-row-reverse", {
                            "text-danger": change < 0,
                            "text-success": change >= 0,
                        })}
                    >
                        {change.toFixed(2)}%
                    </div>
                )
            }
            case "chart":
                {
                    return <SvgRenderer svgString={cell as string} />
                }
            default:
                return '- -'
        }
    }

    return { columns, renderCell }
}