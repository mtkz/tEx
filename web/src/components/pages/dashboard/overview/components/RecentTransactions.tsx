"use client";

import CustomLoading from "@/components/elements/CustomLoading";
import { useTransactionsQuery } from "@/queries/dashboard/transactionsQuery";
import classNames from "classnames";
import React from "react";
import { useTranslation } from "react-i18next";
import TransactionRecord from "./TransactionRecord";
import Link from "next/link";
import { Icon } from "@iconify/react/dist/iconify.js";
import ArrowRight from "@iconify-icons/solar/alt-arrow-right-outline";
import NoDataDisplay from "@/components/elements/NoDataDisplay";
import { ROUTES } from "@/utils/routes";

const PAGE_SIZE = 6;
const PAGE = 1;
const RecentTransactions = () => {
  const { t } = useTranslation("dashboard");
  const { data, isFetched, isLoading } = useTransactionsQuery({
    page: PAGE,
    perPage: PAGE_SIZE,
  });

  return (
    <div className="flex flex-col gap-4 relative h-full">
      <div className="bg-desktop-default sticky top-0 px-4 pt-3 pb-2 flex justify-between items-center">
        <span className="text-xl !font-medium">{t("recent-transactions")}</span>

        <Link
          href={ROUTES.walletHistory("deposit")}
          className="flex items-center gap-1 text-sm text-content4-foreground"
        >
          {t("view-all")}
          <Icon icon={ArrowRight} width={14} height={14} className="rtl:rotate-180"/>
        </Link>
      </div>

      <div
        className={classNames("h-full flex flex-col w-full gap-3 px-4 pb-3", {
          "justify-center items-center":
            isLoading || data?.transactions.length === 0,
        })}
      >
        {data?.transactions.length === 0 && isFetched && <NoDataDisplay />}
        {isLoading && <CustomLoading />}

        {(!isLoading && isFetched && data)
         &&
          data.transactions.map((rec) => (
            <TransactionRecord transaction={rec} key={rec.typeId} />
          ))}
      </div>
    </div>
  );
};

export default RecentTransactions;
