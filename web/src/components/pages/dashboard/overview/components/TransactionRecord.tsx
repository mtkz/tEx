import { Transaction } from "@/queries";
import moment from "moment";
import React from "react";
import TransactionStatus from "./TransactionStatus";
import { useTranslation } from "react-i18next";
import { formatWithCommas } from "@/utils";
import MaskedValue from "../../components/MaskedValue";
import { useHideAssetsStore } from "../../components/useHideAssetStore";

interface Props {
  transaction: Transaction;
}
const TransactionRecord = ({ transaction }: Props) => {
  const { t } = useTranslation("dashboard");
  const { isHidden } = useHideAssetsStore();
  const type =
    transaction.type == "Withdraw" ? t("withdrawal") : transaction.type;
  return (
    <div className="flex w-full justify-between h-[42px]">
      <div className="flex flex-col h-full justify-between items-start">
        <span className="!font-medium">{type}</span>
        <span className="text-content4-foreground text-xs">
          {moment
            .unix(+transaction.createdAt)
            .local()
            .format("YYYY-MM-DD HH:mm:ss")}
        </span>
      </div>

      <div className="flex flex-col justify-center gap-1 items-end">
        <span className="!font-medium">
          <MaskedValue
            value={formatWithCommas(transaction.amount)}
            isHidden={isHidden}
            className="px-0.5"
          />
          {transaction.symbol}
        </span>

        <TransactionStatus type={type} />
      </div>
    </div>
  );
};

export default TransactionRecord;
