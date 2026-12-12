"use client";

import { CustomTabs } from "@/components/elements";
import { useTranslation } from "react-i18next";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import CustomLoading from "@/components/elements/CustomLoading";

const TVChart = dynamic(() => import('../../../fragments/tvChart/index'))
const DepthChart = dynamic(() => import("./depthChart/DepthChart"));
const NetworkTabSection = dynamic(
  () => import("../networkTab/NetworkTabSection")
);
const InfoTabSection = dynamic(() => import("../infoTab/InfoTabSection"));

enum Tabs {
  chart,
  depth,
  info,
  network,
}

interface Props {
  market: string;
}

const ChartSection = ({ market }: Props) => {
  const { t } = useTranslation("spot");

  market = market.toUpperCase()
  const tabs = [
    {
      key: Tabs.chart,
      title: t("chart"),
      content: (
        <div className="w-full h-full relative">
          <Suspense fallback={<div className='h-full w-full flex items-center justify-center'><CustomLoading /></div>}>
            <TVChart market={market} />
          </Suspense>
        </div>
      ),
    },
    {
      key: Tabs.depth,
      title: t("depth"),
      content: (
        <Suspense fallback={<div className='h-full w-full flex items-center justify-center'><CustomLoading /></div>}>
          <DepthChart market={market} />
        </Suspense>
      )
    },
    {
      key: Tabs.info,
      title: t("info"),
      content: (
        <Suspense fallback={<div className='h-full w-full flex items-center justify-center'><CustomLoading /></div>}>
          <InfoTabSection market={market} />
        </Suspense>
      )
    },
    {
      key: Tabs.network,
      title: t("network"),
      content: (
        <Suspense fallback={<div className='h-full w-full flex items-center justify-center'><CustomLoading /></div>}>
          <NetworkTabSection market={market} />
        </Suspense>
      )

    },
  ];
  return <CustomTabs items={tabs} size="lg" />;
};

export default ChartSection;
