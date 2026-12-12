"use client"
import { CustomCard } from "@/components/elements/CustomCard"
import { ModifiedTicker, ModifiedTickerObj } from "@/components/pages/markets/hooks/useFilterMarkets"
import { Tab, Tabs } from "@heroui/react"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import TopMoverRow from "./components/TopMoversRow"
import CustomLoading from "@/components/elements/CustomLoading"

enum TopMovers {
  topGainers = 'topGainers',
  topLosers = 'topLosers',
  topVolumes = 'topVolumes'
}

interface TopMoversDataT {
  topGainers: ModifiedTicker[]
  topLosers: ModifiedTicker[]
  topVolumes: ModifiedTicker[]
}

interface TopMoversSectionProps {
  marketTickers?: ModifiedTickerObj
}

export const TopMoversSection: React.FC<TopMoversSectionProps> = ({ marketTickers }) => {

  const [topMoversData, setTopMoversData] = useState<TopMoversDataT>()

  const { t } = useTranslation("coin-price")

  useEffect(() => {
    const worker = new Worker(
      new URL(
        "../../../../../../public/workers/topMoversWorker.ts",
        import.meta.url
      )
    )

    worker.postMessage(marketTickers)

    worker.onmessage = (e) => {
      setTopMoversData(e.data)
    }

    return () => {
      worker.terminate()
    }
  }, [marketTickers])

  useEffect(() => { console.log('TopMovers', TopMovers) }, [topMoversData])

  return (
    <section>
      <CustomCard className='border border-divider bg-transparent p-4'>
        <Tabs aria-label="top movers" variant="light" classNames={{ tab: 'text-xs', panel: "min-h-[200px]" }} defaultSelectedKey={TopMovers.topGainers}>
          {
            Object.keys(TopMovers).map((key) => {
              const tabKey = TopMovers[key as keyof typeof TopMovers] // "topGainers" | "topLosers" | "topVolumes"
              const list = topMoversData?.[tabKey] ?? []

              return (
                <Tab key={tabKey} title={t(tabKey)} className="flex flex-col gap-2 justify-center">
                  {
                    list.length > 0
                      ?
                      list.map((moverTicker) => (
                        <TopMoverRow
                          key={moverTicker.market}
                          marketTicker={moverTicker}
                        />
                      ))
                      :
                      <div className="flex items-center justify-center w-full h-full">
                        <CustomLoading />
                      </div>
                  }
                </Tab>
              )
            })
          }
        </Tabs>
      </CustomCard>
    </section>
  )
}
