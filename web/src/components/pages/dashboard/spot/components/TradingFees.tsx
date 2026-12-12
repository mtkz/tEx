"use client";

import { Icon } from "@iconify/react/dist/iconify.js";
import Link from "next/link";
import React from "react";
import { useTranslation } from "react-i18next";
import ArrowRight from "@iconify-icons/solar/alt-arrow-right-outline";
import Forward from "@iconify-icons/solar/forward-2-bold";
import Reply from "@iconify-icons/solar/reply-2-bold";

const MAKER_FEE = 0;
const TAKER_FEE = 0;

const TradingFees = () => {
  const { t } = useTranslation("dashboard");
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex justify-between w-full">
        <span className="text-xl !font-medium">{t("spot-trading-fees")}</span>
        <Link
          href=""
          className="flex items-center gap-1 text-sm text-content4-foreground"
        >
          {t("details")}
          <Icon icon={ArrowRight} width={14} height={14} className="rotate-180"/>
        </Link>
      </div>

      <div className="flex gap-20 text-content4-foreground text-xs">
        <div className="flex items-center gap-1">
          <Icon width={18} height={18} icon={Forward} className="rotate-180"/>
          {t("maker-fee")}: {MAKER_FEE}%
        </div>

        <div className="flex items-center gap-1">
          <Icon width={18} height={18} icon={Reply} className="rotate-180"/>
          {t("taker-fee")}: {TAKER_FEE}%
        </div>
      </div>
    </div>
  );
};

export default TradingFees;
