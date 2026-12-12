import { cn } from "@/lib/utils";
import { WithdrawStatus as WithdrawStatusT } from "@/queries";
import classNames from "classnames";
import React from "react";
import { useTranslation } from "react-i18next";

interface Props {
  status: WithdrawStatusT;
}

const WithdrawStatus = ({ status }: Props) => {
  const { t } = useTranslation("dashboard");
  return (
    <div className="flex gap-1 items-center">
      <div
        className={classNames(
          "w-3 h-3 rounded-full flex justify-center items-center",
          {
            "bg-secondary": status === "Pending",
            "bg-success": status === "Succeeded",
            "bg-danger": status === "Canceled",
          }
        )}
      >
        {status === "Succeeded" && (
          <div className="w-0.5 h-1 border-b border-r border-background rotate-45" />
        )}
      </div>

      <span className={cn("text-sm", status === 'Succeeded' && 'text-success')}>
        {status === "Pending" && t("pending-withdrawal")}

        {status === "Succeeded" && t("withdrawal-succeeded")}

        {status === "Canceled" && t("withdrawal-canceled")}
      </span>
    </div>
  );
};

export default WithdrawStatus;
