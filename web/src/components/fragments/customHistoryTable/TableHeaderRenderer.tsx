import React from "react";
import { useTranslation } from "react-i18next";
import { TableHeaderDropDown } from "@/components/elements";
import { ColumnsType } from "@/utils/types";

interface Props {
  column: ColumnsType;
}

export const TableHeaderRenderer: React.FC<Props> = ({ column }) => {
  const { t } = useTranslation();

  if (column.dropdown && column.defaultValue && column.itemsList) {
    return (
      <div className="flex items-center gap-1">
        <TableHeaderDropDown
          paramKey={column.name}
          buttonLabel={t(`table:${column.name}`)}
          defaultValue={column.defaultValue}
          itemsList={column.itemsList}
        />
      </div>
    );
  }

  return <>{t(`table:${column.name}`)}</>;
};
