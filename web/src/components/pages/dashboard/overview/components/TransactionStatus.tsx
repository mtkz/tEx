import React from "react";
import { useTranslation } from "react-i18next";

interface Props {
  status?: "pending" | "done";
  type: string;
}

const TransactionStatus = ({ status = "done", type }: Props) => {
  const { t } = useTranslation("dashboard");
  return (
    <div className="flex items-center gap-1">
      {status === "pending" && (
        <>
          <div className="h-3 w-3 rounded-full bg-secondary" />
          <span className="text-xs text-content4-foreground">
            {t("pending")} &nbsp;
            {type.toLowerCase()}
          </span>
        </>
      )}

      {status === "done" && (
        <>
          {" "}
          <div className="h-3 w-3 rounded-full bg-success flex items-center justify-center">
            <div className="h-1 w-1.5 -rotate-45 border-l border-b border-background" />
          </div>
          <span className="text-xs text-content4-foreground">
            {type} &nbsp;
            {t("succeeded")}
          </span>
        </>
      )}
    </div>
  );
};

export default TransactionStatus;
