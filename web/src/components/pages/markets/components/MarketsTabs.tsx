'use client'

import { ROUTES } from "@/utils/routes"
import { Tab, Tabs } from "@heroui/react"
import { usePathname, useRouter } from "next/navigation"
import React, { useEffect, useState, useMemo } from "react"
import { useTranslation } from "react-i18next"

const MarketsTabs = () => {
  const { t, i18n:{resolvedLanguage}} = useTranslation("markets")
  const pathname = usePathname()
  const router = useRouter()

  const locale = useMemo(() => {
    const match = pathname.match(/^\/([a-z]{2})(\/|$)/)
    return match ? match[1] : resolvedLanguage
  }, [pathname])

  const localizedRoutes = useMemo(() => ({
    favorites: `/${locale}${ROUTES.favorites}`,
    spot: `/${locale}${ROUTES.market}`,         
  }), [locale])

  const tabs = [
    { key: "favorites", title: t("favorites"), href: localizedRoutes.favorites },
    { key: "spot", title: t("spot-market"), href: localizedRoutes.spot },
  ]

  const [selectedKey, setSelectedKey] = useState<string>("spot")

  useEffect(() => {
    if (pathname.includes("/favorites")) {
      setSelectedKey("favorites")
    } else {
      setSelectedKey("spot")
    }
  }, [pathname])

  const handleSelectionChange = (key: React.Key) => {
    const tab = tabs.find((t) => t.key === key)
    if (tab) {
      setSelectedKey(tab.key)
      router.push(tab.href)
    }
  }

  return (
    <Tabs
      selectedKey={selectedKey}
      onSelectionChange={handleSelectionChange}
      aria-label="Markets Tabs"
      variant="light"
      classNames={{
        cursor: "!bg-transparent shadow-none",
        tab: "text-base",
      }}
    >
      {tabs.map((tab) => (
        <Tab key={tab.key} title={tab.title} />
      ))}
    </Tabs>
  )
}

export default MarketsTabs
