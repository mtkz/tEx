import { CardBody } from "@heroui/react";
import React, { memo } from "react";
import OverviewHeading from "./components/OverviewHeading";
import RecentTransactions from "./components/RecentTransactions";
import AssetsList from "../components/AssetsList";
import { CustomCard } from "@/components/elements/CustomCard";
import { EquityTrendChart } from "./components/EquityTrendChart";

const Overview = () => {
  return (
    <div className="w-full grid-layout-overview-tablet smDesktop:grid-layout-overview-desktop parentPage">
      <CustomCard className="h-full area-balance">
        <CardBody className="px-6 py-[28px]">
          <OverviewHeading />
        </CardBody>
      </CustomCard>

      <CustomCard className="h-full area-trend">
        <EquityTrendChart />
      </CustomCard>

      <CustomCard
        className="h-full area-recent-transactions"
        radius="sm"
        shadow="none"
      >
        <CardBody className="p-0">
          <RecentTransactions />
        </CardBody>
      </CustomCard>

      <CustomCard className="h-fit max-h-full area-asset-list">
        <CardBody className="p-0 h-fit table-scrollbar">
          <AssetsList />
        </CardBody>
      </CustomCard>
    </div>
  );
};

export default memo(Overview);
