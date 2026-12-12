'use client'
import { ROUTES } from "@/utils/routes"
import { Tab, Tabs } from "@heroui/react"
import { usePathname, useRouter } from "next/navigation"
import React, { useEffect } from "react"
import { useTranslation } from "react-i18next"
import { FiatDepositActionSection } from "./FiatDepositActionSection"
import useGetUserInfoQuery from "@/queries/user/useGetUserInfoQuery"
import useFiatDepositStore from "../hooks/fiatDepositStore"
import { FiatDepositTipSection } from "./FiatDepositTipSection"
import { HeaderBox } from "./HeaderBox"
import { BlockModal } from "@/components/elements/BlockModal"

interface Tab {
    title: string
    href: string,
    content: React.ReactNode
}

export const FiatDepositTabs = () => {
    const { t, i18n } = useTranslation("dashboard")
    const currentLocale = i18n.language

    const pathname = usePathname()
    const {push} = useRouter()

    const { setUserInfoData } = useFiatDepositStore()

    const { data: userInfoData, isFetched: userDataIsFetched } = useGetUserInfoQuery()

    const tabs = [
        { title: t("cardToCard"), href: ROUTES.fiatDeposit(currentLocale, 'card-to-card'), content: <FiatDepositActionSection depositType="card-to-card" /> },
        { title: t("verifiedDeposit"), href: ROUTES.fiatDeposit(currentLocale, 'verified-deposit'), content: <FiatDepositActionSection depositType="verified-deposit" /> },
        { title: t("accountToAccount"), href: ROUTES.fiatDeposit(currentLocale, 'account-to-account'), content: <FiatDepositActionSection depositType="account-to-account" /> },
    ]

    useEffect(() => {
        if (userDataIsFetched && userInfoData) setUserInfoData(userInfoData)
    }, [userDataIsFetched, userInfoData])

    return (
        <>
            <BlockModal actionBtn={t('user:identityBlockModal.cta')} description={t('user:identityBlockModal.des')} onAction={() => push(ROUTES.identityVerification)} open={!userInfoData?.isVerified && userDataIsFetched} />
            <Tabs
                selectedKey={pathname}
                key={"solid"}
                aria-label="fiat-deposit"
                color="primary"
                variant="light"
                classNames={{ cursor: "shadow-none", tab: "text-base" }}
            >
                {tabs.map((item) => (
                    <Tab key={item.href} title={item.title} href={item.href} className="flex flex-col gap-6">
                        <HeaderBox />
                        <div className="flex flex-wrap justify-between gap-16">
                            {item.content}
                            <FiatDepositTipSection />
                        </div>
                    </Tab>
                ))}
            </Tabs >
        </>
    )
}