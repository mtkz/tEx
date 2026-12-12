// app/spot-trade/layout.tsx
import React from "react";
import { CardBody } from "@heroui/react";
import MarketTickerWrapper from "@/components/pages/spot/marketTicker/MarketTickerWrapper";
import { CustomCard } from "@/components/elements/CustomCard";

export default function SpotTradeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="lg:grid-layout-spot-desktop md:grid-layout-spot-tablet grid-layout-spot-mobile min-h-screen [&>*]:overflow-hidden">
      {/* Market Widget – now persistent */}
      <CustomCard className="area-marketTicker hidden lg:block">
        <CardBody className="h-full relative">
          <MarketTickerWrapper />
        </CardBody>
      </CustomCard>

      {children}
    </div>
  );
}