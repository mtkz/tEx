"use client"
import { CustomTabs } from '@/components/elements'
import { useTableHistoryStore } from '@/components/fragments/customHistoryTable/useTableHistoryStore'
import { ROUTES } from '@/utils/routes'
import React, { useEffect, useState } from 'react'

type TabT = {
    key: string,
    title: string,
    href: string
}

interface LayoutTabsWrapperProps {
    tabs: TabT[]
}

export const LayoutTabsWrapper: React.FC<LayoutTabsWrapperProps> = ({tabs}) => {

const [modifiedTabs, setModifiedTabs] = useState(tabs)

const {orderCount} = useTableHistoryStore()

useEffect(() => {
    const newTabsArray = tabs.map((tab) => (
        tab.key === ROUTES.orderHistory("open-order") ? {...tab, title: `${tab.title} ${orderCount ? `(${orderCount})` : ''}`} : tab
    ))

    setModifiedTabs(newTabsArray)
}, [orderCount, tabs])

  return (
    <CustomTabs items={modifiedTabs} asLink size="lg"/>
  )
}
