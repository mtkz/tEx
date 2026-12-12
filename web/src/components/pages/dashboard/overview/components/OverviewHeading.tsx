"use client";

import HeadingNavs from "../../components/HeadingNavs";
import EstimatedBalance from "./EstimatedBalance";

const OverviewHeading = () => {
  return (
    <div className="flex justify-between items-center h-full">
      <EstimatedBalance />

      <HeadingNavs type="overview" />
    </div>
  );
};

export default OverviewHeading;
