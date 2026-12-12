"use client";

import { CustomTabsWithDropdown } from "@/components/fragments";
import { memo, useMemo } from "react";
import { useTranslation } from "react-i18next";
import dynamic from "next/dynamic";

const Limit = dynamic(() => import("./components/Limit"));
const Market = dynamic(() => import("./components/Market"));
const StopLimit = dynamic(() => import("./components/StopLimit"));
const StopMarket = dynamic(() => import("./components/StopMarket"));

enum Tabs {
  limit,
  market,
  stopLimit,
  stopMarket,
  oco,
}

interface Props {
  market: string;
}

const OrderFormSection = ({ market }: Props) => {

  const { t } = useTranslation("spot");

  const tabs = useMemo(
    () => [
      {
        key: Tabs.limit,
        title: t("limit"),
        content: <Limit market={market} key={Tabs.limit} />,
      },
      {
        key: Tabs.market,
        title: t("market"),
        content: <Market market={market} key={Tabs.market} />,
      },
      {
        options: [
          {
            key: Tabs.stopLimit,
            title: t("stop-limit"),
            content: <StopLimit market={market} key={Tabs.stopLimit} />,
          },
          {
            key: Tabs.stopMarket,
            title: t("stop-market"),
            content: <StopMarket market={market} key={Tabs.stopMarket} />,
          },
          // { key: Tabs.oco, title: t("oco"), content: <span>oco</span> },
        ],
      },
    ],
    [market, t]
  );

  return <CustomTabsWithDropdown items={tabs} />;
};

export default memo(OrderFormSection);
