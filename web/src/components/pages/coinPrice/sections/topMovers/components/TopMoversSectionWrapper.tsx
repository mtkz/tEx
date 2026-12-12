"use client"

import { ModifiedTickerObj } from "@/components/pages/markets/hooks/useFilterMarkets"
import { useMarketTickersMsg } from "@/components/pages/spot/marketTicker/useMarketTickersMsg"
import { useMarketTickersQuery } from "@/queries"
import { useMemo } from "react"
import { TopMoversSection } from "../TopMoversSection"

export const TopMoversSectionWrapper = () => {
  const data = useMarketTickersMsg()
  const { data: staticData } = useMarketTickersQuery()
  const { tickers } = staticData || {}

  const newData = useMemo(() => {
    const temp: ModifiedTickerObj = { ...tickers }
    if (data) {
      Object.entries(data).forEach(([key, row]) => {
        if (temp[key]) {
          const change =
            row.openPrice !== 0
              ? ((row.closePrice - row.openPrice) / row.openPrice) * 100
              : 0
          temp[key] = {
            ...temp[key],
            change,
            close: row.closePrice.toString(),
            high: row.high.toString(),
            low: row.low.toString(),
            market: row.market,
            open: row.openPrice.toString(),
            quoteVolume: row.quoteAmount.toString(),
            volume: row.volume.toString(),
          }
        }
      })
    }
    return temp
  }, [tickers, data])

  return <TopMoversSection marketTickers={newData} />
}