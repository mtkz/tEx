import { CustomButton } from "@/components/elements/CustomButton";
import { Session } from "@/queries";
import { Tooltip } from "@heroui/react";
import moment from "moment";
import React from "react";
import { useTranslation } from "react-i18next";

interface Props {
  onDelete: (id: string) => void;
}
const useLoginHistoryColumns = ({ onDelete }: Props) => {
  const { t } = useTranslation("user");
  const columns = [
    { key: "createdAt", label: t("time"), isSortable: true },
    { key: "lastUsedAt", label: t("last-active"), isSortable: true },
    { key: "ipAddress", label: t("ip-address"), isSortable: false },
    { key: "userAgent", label: t("user-agent"), isSortable: false },
    { key: "status", label: t("status"), isSortable: false },
    { key: "action", label: t("action"), isSortable: false },
  ];

  const renderCell = (row: Session, columnKey: keyof Session | "action") => {
    if (columnKey === "action") {
      return (
        <CustomButton
          size="md"
          variant="flat"
          color="danger"
          onClick={() => onDelete(row.id)}
          className="disabled:text-content4 disabled:bg-content2"
          disabled={row.status.toLowerCase() !== "active"}
        >
          {t("terminate")}
        </CustomButton>
      );
    }

    const cell = row[columnKey as keyof Session];

    switch (columnKey) {
      case "createdAt":
        return (
          <span className="text-sm text-foreground">
            {moment.unix(Number(cell)).local().format("YYYY-MM-DD HH:mm:ss")}
          </span>
        );

      case "lastUsedAt":
        return (
          <span className="text-sm text-foreground">
            {moment.unix(Number(cell)).local().format("YYYY-MM-DD HH:mm:ss")}
          </span>
        );

      case "ipAddress":
        return <span className="text-sm text-foreground">{cell}</span>;

      case "userAgent":
        return (
          <div className="text-sm text-foreground flex items-center gap-1">
            <span className="max-w-[160px] truncate ">{cell}</span>
            <Tooltip
              placement="bottom"
              content={cell}
              classNames={{
                base: "w-[160px]",
                content: "bg-content2",
              }}
            >
              <div className="w-4 h-4 flex justify-center items-center rounded-full bg-content2">
                ?
              </div>
            </Tooltip>
          </div>
        );

      case "status":
        return (
          <span className="text-sm text-foreground">
            {t(cell.toLowerCase())}
          </span>
        );
    }
  };

  return { columns, renderCell };
};

export default useLoginHistoryColumns;
