/* eslint-disable */
/* @ts-nocheck */
"use client";

import { useTvChartTheme } from "@/components/fragments/tvChart/tvChartTheme";
import useCSSVariables from "@/hooks/useCSSVariable";
import { useMarketConfigQuery } from "@/queries";

import {
  createChart,
  AreaSeries,
  ColorType,
  IChartApi,
} from "lightweight-charts";

import { convertKlineData, endpoints, getSecondsFromResolution } from "@/utils";
import ApiRequest from "@/utils/apiRequest";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { KlineDataOutput } from "@/utils/convertKlineData";
import { subscribeOnStream, unsubscribeFromStream } from "@/components/fragments/tvChart/streaming";
import { TimeFrameObjT as TradingViewAreaTimeFrameObjT } from "./TradingViewAreaTabs";
import CustomLoading from "@/components/elements/CustomLoading";


interface Props {
  timeFrame: TradingViewAreaTimeFrameObjT
  market: string;     // default market "BTC_USDT"
}

export default function TradingViewAreaLike({
  market,
  timeFrame: { duration, resolution }
}: Props) {
  const { data: marketConfig, isFetched } = useMarketConfigQuery({ market: market ?? '' });

  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  const { herouiPrimary, herouiForeground, herouiDivider } = useCSSVariables([
    "--heroui-primary",
    "--heroui-foreground",
    "--heroui-divider",
  ]);

  const { theme } = useTheme();
  const { dark, light } = useTvChartTheme();

  // ========================================================
  // FETCH HISTORICAL CANDLE DATA USING YOUR BACKEND
  // ========================================================

  async function loadHistoricalData() {
    if (!marketConfig) return [];

    const periodSeconds = getSecondsFromResolution(resolution); // same as TradingView
    const now = Math.floor(Date.now() / 1000);
    const from = now - 60 * 60 * 24 * duration; // 30 days history

    const params = {
      market: marketConfig.slug,
      resolution: periodSeconds,
      from,
      to: now,
    };

    try {
      const response = await ApiRequest.get(endpoints.tvHistory, { params });

      // @ts-ignore

      if (response.s === "no_data") return [];

      // @ts-ignore

      const bars = convertKlineData(response as KlineDataOutput);

      // FIX: Lightweight-Charts requires seconds, not milliseconds
      return bars.map((bar) => ({
        time: Math.floor(bar.time / 1000),
        value: bar.close,
        open: bar.open,
        high: bar.high,
        low: bar.low,
        volume: bar.volume,
      }));
    } catch (err) {
      console.warn("Historical load error:", err);
      return [];
    }
  }

  // ========================================================
  // CHART SETUP
  // ========================================================

  useEffect(() => {
    if (!containerRef.current || !marketConfig) return;

    const chart: IChartApi = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 400,
      layout: {
        textColor: `hsl(${herouiForeground})`,
        background: {
          type: ColorType.Solid,
          color: theme === "dark" ? dark : light,
        },
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { visible: false },
      },
      crosshair: {
        vertLine: { labelBackgroundColor: `hsl(${herouiDivider})` },
        horzLine: { labelBackgroundColor: `hsl(${herouiDivider})` },
      },
    });

    const series = chart.addSeries(AreaSeries, {
      lineColor: `hsl(${herouiPrimary})`,
      topColor: `hsl(${herouiPrimary})`,
      bottomColor: `hsl(${herouiPrimary} / 0.1)`,
    });

    // ====================================================
    // Load historical data and apply to chart
    // ====================================================
    (async () => {
      const historicalData = await loadHistoricalData();
      // @ts-ignore

      series.setData(historicalData);
      chart.timeScale().fitContent();

      // ====================================================
      // Subscribe to live updates
      // ====================================================
      if (historicalData.length > 0) {
        const lastBar = historicalData[historicalData.length - 1];
        subscribeOnStream(
          { ticker: marketConfig.slug },
          resolution,
          // @ts-ignore

          (bar) => {
            series.update({
              // @ts-ignore

              time: Math.floor(bar.time / 1000),
              value: bar.close,
            });
          },
          `live-${marketConfig.slug}`,
          null,
          lastBar
        );
      }
    })();

    // ====================================================
    // TOOLTIP
    // ====================================================
    const tooltip = document.createElement("div");
    tooltip.style.position = "absolute";
    tooltip.style.display = "none";
    tooltip.style.pointerEvents = "none";
    tooltip.style.padding = "8px 12px";
    tooltip.style.background = "rgba(30, 30, 30, 0.9)";
    tooltip.style.color = "white";
    tooltip.style.borderRadius = "8px";
    tooltip.style.fontSize = "12px";
    tooltip.style.zIndex = "1000";
    tooltip.style.whiteSpace = "nowrap";

    tooltipRef.current = tooltip;
    containerRef.current.appendChild(tooltip);

    chart.subscribeCrosshairMove((param) => {
      if (!param.time || !param.point) {
        tooltip.style.display = "none";
        return;
      }
      // @ts-ignore

      const price = param.seriesData.get(series)?.value;
      if (price === undefined) {
        tooltip.style.display = "none";
        return;
      }

      const date = new Date(param.time as number * 1000);

      tooltip.innerHTML = `
        <div style="font-size: 14px; font-weight: 600;">${price.toLocaleString()}</div>
        <div>${date.toLocaleDateString()}</div>
        <div>${date.toLocaleTimeString()}</div>
      `;

      tooltip.style.left = param.point.x + 15 + "px";
      tooltip.style.top = param.point.y - 40 + "px";
      tooltip.style.display = "block";
    });

    // Resize handling
    const handleResize = () => {
      chart.applyOptions({
        width: containerRef.current?.clientWidth || 0,
      });
    };
    window.addEventListener("resize", handleResize);

    return () => {
      chart.remove();
      tooltip.remove();
      window.removeEventListener("resize", handleResize);

      // Unsubscribe from live updates
      unsubscribeFromStream();
    };
  }, [
    marketConfig,
    resolution,
    theme,
    dark,
    light,
    herouiPrimary,
    herouiDivider,
    herouiForeground,
  ]);

  return (
    <div className="tv-chart-wrapper h-full">
      {
        (!isFetched)
          ?
          <div className="flex items-center justify-center h-full">
            <CustomLoading />
          </div>
          :
          <div
            ref={containerRef}
            style={{ width: "100%", height: 300, position: "relative" }}
          />
      }
    </div>
  );
}
