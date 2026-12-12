'use client'
import { useMarketConfigQuery } from "@/queries"
import {
    getBaseAndQuoteFromPair,
} from "@/utils"
import Image from "next/image"
import { ROUTES } from "@/utils/routes"
import { ModifiedTicker } from "@/components/pages/markets/hooks/useFilterMarkets"
import { AmountPair } from "@/components/elements/AmountPair"
import { ChangePriceChip } from "@/components/elements/ChangePriceChip"
import Link from "next/link"

interface Props {
    marketTicker: ModifiedTicker
}
const TopMoverRow = ({ marketTicker }: Props) => {
    const { data: config } = useMarketConfigQuery({
        market: marketTicker.market,
    });
    const { pricePrecision } = config || {};

    const { base, quote } = getBaseAndQuoteFromPair(marketTicker.market)

    return (
        <Link className="block" href={ROUTES.coinPrice(base)} title={marketTicker.baseName}>
            <div className="flex items-center gap-2 w-full p-2">
                <Image
                    src={marketTicker.iconUrl}
                    width={32}
                    height={32}
                    className="rounded-full"
                    alt={marketTicker.market}
                />
                <div className="flex flex-col w-full">
                    <div className="flex items-center justify-between gap-4">
                        <span className="text-sm-medium">{base}</span>
                        <AmountPair amountPair={{ amount: marketTicker.close, currencySymbol: quote, precision: pricePrecision }} className="text-sm-medium" />
                    </div>
                    <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-foreground-400 whitespace-nowrap">{marketTicker.baseName}</span>
                        <ChangePriceChip
                            priceProps={{
                                close: marketTicker.close,
                                open: marketTicker.open
                            }}
                            chipProps={{
                                size: "sm",
                                variant: "light",
                                classNames: { content: 'p-0', base: 'p-0' }
                            }}
                        />
                    </div>
                </div>
            </div>
        </Link>
    )
}

export default TopMoverRow
