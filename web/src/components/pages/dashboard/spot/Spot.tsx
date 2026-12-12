import { CardBody } from "@heroui/react";
import React from "react";
import SpotHeading from "./components/SpotHeading";
import TradingFees from "./components/TradingFees";
import AssetsList from "../components/AssetsList";
import { CustomCard } from "@/components/elements/CustomCard";

const Spot = () => {
  return (
    <div className="flex flex-col gap-3 parentPage">
      <CustomCard>
        <CardBody className="px-6 py-[28px]">
          <SpotHeading />
        </CardBody>
      </CustomCard>

      <CustomCard>
        <CardBody className="px-4 py-[28px]">
          <TradingFees />
        </CardBody>
      </CustomCard>

      <CustomCard>
        <CardBody className="p-0 table-scrollbar min-h-[250px]">
          <AssetsList />
        </CardBody>
      </CustomCard>
    </div>
  );
};

export default Spot;
