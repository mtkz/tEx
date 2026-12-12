"use client"

import { useState } from "react"
import { Area, AreaChart, XAxis } from "recharts"
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
} from "@/components/shadcn-ui/chart"
import { CardBody, CardHeader, Chip, Tab, Tabs } from "@heroui/react"
import { useTranslation } from "react-i18next"
import moment from "moment"

// === Sample chart data ===
// === Generate last 7 days for weekly data ===
const weekData = Array.from({ length: 7 }).map((_, i) => ({
    date: moment().subtract(6 - i, "days").format("MM-DD"), // last 7 days
    balance: 1,
}))

// === Generate monthly data (for example: every 5 days in last 30 days) ===
const monthData = Array.from({ length: 7 }).map((_, i) => ({
    date: moment().subtract(30 - 1 - i * 5, "days").format("MM-DD"), // spaced by ~5 days
    balance: 1,
}))

// === Chart configuration ===
const chartConfig = {
    balance: {
        label: "Balance",
        color: "hsl(var(--heroui-primary))",
    },
} satisfies ChartConfig

// === Enum for filters ===
enum FILTER_TIME_FORMATS {
    Week = "week",
    Month = "month",
}

export function EquityTrendChart() {
    const { t } = useTranslation("dashboard")
    const [filter, setFilter] = useState<FILTER_TIME_FORMATS>(FILTER_TIME_FORMATS.Week)

    const chartData = filter === FILTER_TIME_FORMATS.Week ? weekData : monthData

    const filterTimeTabs = [
        {
            key: FILTER_TIME_FORMATS.Week,
            label: t(`equityTrendTimeFilters.${FILTER_TIME_FORMATS.Week}`),
        },
        {
            key: FILTER_TIME_FORMATS.Month,
            label: t(`equityTrendTimeFilters.${FILTER_TIME_FORMATS.Month}`),
        },
    ]

    return (
        <>
            <CardHeader className="justify-between gap-6">
                <div className="text-xl-medium flex gap-1">{t("equityTrend")} 
                    <Chip color="primary" variant="faded">{t('common:comingSoon')}</Chip>
                </div>

                <Tabs
                    aria-label="filter time format"
                    selectedKey={filter}
                    onSelectionChange={(key) => setFilter(key as FILTER_TIME_FORMATS)}
                    items={filterTimeTabs}
                >
                    {(item) => <Tab key={item.key} title={item.label} />}
                </Tabs>
            </CardHeader>

            <CardBody>
                <ChartContainer config={chartConfig} className="aspect-auto h-full w-full">
                    <AreaChart
                        accessibilityLayer
                        data={chartData}
                        margin={{ left: 16, right: 16 }}
                    >
                        <XAxis
                            dataKey="date"
                            type="category"
                            tickLine={false}
                            axisLine
                            tickMargin={8}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={(props) => {
                                const { active, payload, label } = props
                                if (!active || !payload || payload.length === 0) return null

                                return (
                                    <div className="bg-default-surface p-2 rounded-small shadow-lg border border-divider text-sm min-w-fit">
                                        <div>{t('date')}: {label}</div>
                                        {payload.map((p) => (
                                            <div key={p.name}>
                                                <span>{t(`${p.name}`)}: </span>
                                                <strong>${p.value === 1 ? 0 : p.value}</strong>
                                            </div>
                                        ))}
                                    </div>
                                )
                            }}
                        />

                        <defs>
                            <linearGradient id="fillBalance" x1="0" y1="0" x2="0" y2="1">
                                <stop
                                    offset="5%"
                                    stopColor="var(--color-balance)"
                                    stopOpacity={0.8}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--color-balance)"
                                    stopOpacity={0.1}
                                />
                            </linearGradient>
                        </defs>

                        <Area
                            dataKey="balance"
                            type="natural"
                            fill="url(#fillBalance)"
                            fillOpacity={0.4}
                            stroke="var(--color-balance)"
                            stackId="a"
                        />
                    </AreaChart>
                </ChartContainer>
            </CardBody>
        </>
    )
}