'use client'
import { ROUTES } from "@/utils/routes";
import Link from "next/link";
import React from "react";
import { Trans, useTranslation } from "react-i18next";

const NonAuthorizedOrderHistory = () => {
  const { t } = useTranslation("spot");
  return (
    <div className="w-full h-full flex justify-center items-center">
      <Trans
        t={t}
        i18nKey={'nonAuthorizedOrderHistory'}
        values={{
          login: t('auth:login'),
          register: t('auth:register')
        }}
        components={{
          loginAction: <Link href={ROUTES.login} className="text-primary p-1.5" />,
          registerAction: <Link href={ROUTES.signUp} className="text-primary p-1.5" />
        }}
      />
    </div>
  );
};

export default NonAuthorizedOrderHistory;
