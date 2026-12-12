"use client";
import { CustomCard } from "@/components/elements/CustomCard";
import React from "react";
import { SecurityCardWrapper } from "./SecurityCardWrapper";
import { useTranslation } from "react-i18next";
import { CustomButton } from "@/components/elements/CustomButton";
import { Icon } from "@iconify/react";
import LoginPassIcon from "@iconify-icons/solar/key-square-2-outline";
import LoginHistoryIcon from "@iconify-icons/solar/history-outline";
import Link from "next/link";
import { ROUTES } from "@/utils/routes";

enum SECURITY_ITEMS {
  LoginHistory,
  LoginPassword,
}

export const SecurityAdvanceSetSection = () => {
  const { t } = useTranslation("user");

  const securityItems = [
    {
      key: SECURITY_ITEMS.LoginHistory,
      label: t("loginHistory"),
      icon: <Icon icon={LoginHistoryIcon} width={24} />,
      description: t("loginHistoryDescription"),
      action: (
        <CustomButton as={Link} href={ROUTES.loginHistory} variant="bordered">
          {t("view")}
        </CustomButton>
      ),
    },
    {
      key: SECURITY_ITEMS.LoginPassword,
      label: t("loginPass.label"),
      icon: <Icon icon={LoginPassIcon} width={24} />,
      description: t("loginPass.des"),
      action: (
        <CustomButton as={Link} href={ROUTES.changePassword} variant="bordered">
          {t("change")}
        </CustomButton>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-2xl-semibold">{t("advanceSetting")}</h2>
      <CustomCard className="py-8 px-6 flex flex-col divide-y-1 divide-divider [&>div]:py-4 first:[&>div]:pt-0 last:[&>div]:pb-0">
        {securityItems.map((item) => (
          <SecurityCardWrapper
            key={item.key}
            label={item.label}
            icon={item.icon}
            description={item.description}
            action={item.action}
          />
        ))}
      </CustomCard>
    </div>
  );
};
