"use client";
import { CustomButton } from "@/components/elements/CustomButton";
import { ROUTES } from "@/utils/routes";
import { Link as HeroLink, Tooltip } from "@heroui/react";
import Link from "next/link";
import React from "react";
import { useTranslation } from "react-i18next";

enum HistoryType {
  OpenOrders,
  OrderHistory,
  TradeHistory,
  ConvertHistory,
}

type HistoryListT = {
  key: HistoryType;
  label: string;
  href: string;
};

export const OrdersNav = () => {
  const { t } = useTranslation("asset");

  const historyList: HistoryListT[] = [
    {
      key: HistoryType.OpenOrders,
      label: t("orderTypes.open"),
      href: ROUTES.orderHistory("open-order"),
    },
    {
      key: HistoryType.OrderHistory,
      label: t("orderTypes.order"),
      href: ROUTES.orderHistory("order-history"),
    },
    {
      key: HistoryType.TradeHistory,
      label: t("orderTypes.trade"),
      href: ROUTES.orderHistory("trade-history"),
    },
    {
      key: HistoryType.ConvertHistory,
      label: t("orderTypes.convert"),
      href: ROUTES.orderHistory("convert-history"),
    },
  ];
  return (
    <Tooltip
      className="flex flex-col items-stretch space-y-4 p-3 !max-w-[350px]"
      content={historyList.map((item) => (
        <HeroLink
          color="foreground"
          className="hover:text-primary transition-all"
          key={item.key}
          as={Link}
          href={item.href}
        >
          {item.label}
        </HeroLink>
      ))}
    >
      <CustomButton
        size="md"
        variant="light"
        as={Link}
        href={ROUTES.orderHistory("open-order")}
      >
        {t("common:orders")}
      </CustomButton>
    </Tooltip>
  );
};
