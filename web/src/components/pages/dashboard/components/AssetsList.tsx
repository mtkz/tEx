"use client";

import CustomSearch from "@/components/elements/CustomSearch";
import { Checkbox } from "@heroui/react";
import { ChangeEvent } from "react";
import { useTranslation } from "react-i18next";

import { useAssets } from "./useAssets";
import AssetsTable from "./AssetsTable";

const AssetsList = () => {
  const { t } = useTranslation("dashboard");

  function handleSearchChange(e: ChangeEvent<HTMLInputElement>) {
    setSearchValue(e.target.value);
  }

  const {
    modifiedBalances,
    isSmallAssetsHidden,
    searchValue,
    setSearchValue,
    toggleSmallAssetsHidden,
  } = useAssets();

  return (
    <div className="flex flex-col gap-4 relative  overflow-hidden ">
      <div className="bg-desktop-default sticky z-60 top-0 px-4 pt-8 pb-2 flex justify-between items-center overflow-hidden flex-shrink-0">
        <span className="text-xl !font-medium">{t("assets-list")}</span>

        <div className="flex items-center gap-4">
          <CustomSearch
            radius="sm"
            searchValue={searchValue}
            onSearch={handleSearchChange}
            className="w-[160px]"
          />

          <Checkbox
            isSelected={isSmallAssetsHidden}
            onValueChange={toggleSmallAssetsHidden}
            radius="sm"
            color="primary"
            className="text-nowrap"
            classNames={{
              wrapper: "border-default-500 border",
            }}
          >
            {t("hide-small-balances")}
          </Checkbox>
        </div>
      </div>

      <div className="mx-4 overflow-x-auto smDesktop:overflow-x-hidden table-scrollbar overflow-y-auto h-full mb-4">
        <AssetsTable data={modifiedBalances} />
      </div>
    </div>
  );
};

export default AssetsList;
