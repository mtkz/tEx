"use client";

import React from "react";
import EstimatedBalance from "../../overview/components/EstimatedBalance";
import HeadingNavs from "../../components/HeadingNavs";

const SpotHeading = () => {
  return (
    <div className="flex justify-between items-center">
      <EstimatedBalance />

      <HeadingNavs type="spot" />
    </div>
  );
};

export default SpotHeading;
