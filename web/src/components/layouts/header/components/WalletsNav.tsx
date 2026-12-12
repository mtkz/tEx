"use client";
import { CustomButton } from "@/components/elements/CustomButton";
import Link from "next/link";
import React from "react";
import { useTranslation } from "react-i18next";
import { Icon, IconifyIcon } from "@iconify/react";
import OverviewIcon from "@iconify-icons/solar/wallet-money-bold-duotone";
import SpotIcon from "@iconify-icons/solar/graph-bold-duotone";
import WalletHistoryIcon from "@iconify-icons/solar/document-add-bold-duotone";
import { ROUTES } from "@/utils/routes";
import { DepositNav } from "./transationNav/DepositNav";
import HoverPopover from "@/components/elements/HoverPopover";
import { WithdrawalNav } from "./transationNav/WithdrawalNav";
import Balance from "@/components/pages/dashboard/overview/components/Balance";

enum Routes {
  Overview,
  Spot,
  WalletHistory,
}

type AssetRouteT = {
  key: Routes;
  label: string;
  href: string;
  icon: IconifyIcon;
};

export const WalletsNav = () => {
  const { t } = useTranslation("asset");

  const assetRoutes: AssetRouteT[] = [
    {
      key: Routes.Overview,
      label: t("walletRoutes.overview"),
      href: ROUTES.dashboardOverview,
      icon: OverviewIcon,
    },
    {
      key: Routes.Spot,
      label: t("walletRoutes.spot"),
      href: ROUTES.dashboardSpot,
      icon: SpotIcon,
    },
    {
      key: Routes.WalletHistory,
      label: t("walletRoutes.walletsHistory"),
      href: ROUTES.walletHistory("deposit"),
      icon: WalletHistoryIcon,
    },
  ];

  return (
    <HoverPopover
      popoverProps={{classNames: {content: "flex flex-col items-stretch space-y-4 p-3 !max-w-[350px]"}}}
      content={
        <>
          <Balance/>
          <div className="flex w-full gap-2 [&>*]:flex-1">
            <DepositNav isDisableHover/>
            <WithdrawalNav isDisableHover/>
          </div>
          {assetRoutes.map((route) => (
            <CustomButton
              variant="light"
              key={route.key}
              className="justify-start p-0 h-6 hover:text-primary"
              size="md"
              as={Link}
              href={route.href}
              startContent={<Icon icon={route.icon} width={20} />}
            >
              {route.label}
            </CustomButton>
          ))}
        </>
      }
    >
      <CustomButton
        size="md"
        variant="light"
        as={Link}
        href={ROUTES.dashboardOverview}
      >
        {t("wallets")}
      </CustomButton>
    </HoverPopover>
  );
};
