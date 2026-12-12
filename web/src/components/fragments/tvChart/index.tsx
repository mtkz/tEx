"use client";

import CustomLoading from "@/components/elements/CustomLoading";
import { useMarketConfigQuery } from "@/queries";
import classNames from "classnames";
import { useTheme } from "next-themes";
import React, { useEffect, useRef, useState } from "react";
import {
  ChartingLibraryWidgetOptions,
  IChartingLibraryWidget,
  LanguageCode,
  ResolutionString,
  ThemeName,
} from "../../../../public/static/charting_library/charting_library";
import datafeed from "./datafeed";
import { useTvChartTheme } from "./tvChartTheme";

export interface ChartContainerProps {
  symbol: ChartingLibraryWidgetOptions["symbol"];
  interval: ChartingLibraryWidgetOptions["interval"];
  datafeedUrl: string;
  libraryPath: ChartingLibraryWidgetOptions["library_path"];
  chartsStorageUrl: ChartingLibraryWidgetOptions["charts_storage_url"];
  chartsStorageApiVersion: ChartingLibraryWidgetOptions["charts_storage_api_version"];
  clientId: ChartingLibraryWidgetOptions["client_id"];
  userId: ChartingLibraryWidgetOptions["user_id"];
  fullscreen: ChartingLibraryWidgetOptions["fullscreen"];
  autosize: ChartingLibraryWidgetOptions["autosize"];
  studiesOverrides: ChartingLibraryWidgetOptions["studies_overrides"];
  container: ChartingLibraryWidgetOptions["container"];
}

const getLanguageFromURL = (): LanguageCode | null => {
  const regex = new RegExp("[\\?&]lang=([^&#]*)");
  const results = regex.exec(location.search);
  return results === null
    ? null
    : (decodeURIComponent(results[1].replace(/\+/g, " ")) as LanguageCode);
};

interface Props {
  market: string;
}

const TVChart = ({ market }: Props) => {
  market = market.toUpperCase()
  const { theme } = useTheme();

  const {dark, light} = useTvChartTheme()

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const chartContainerRef = useRef<HTMLDivElement>(
    null
  ) as React.MutableRefObject<HTMLInputElement>;

  const defaultProps: Omit<ChartContainerProps, "container"> = {
    symbol: market,
    interval: "15" as ResolutionString,
    datafeedUrl: "https://demo_feed.tradingview.com",
    libraryPath: "/static/charting_library/",
    chartsStorageUrl: "https://saveload.tradingview.com",
    chartsStorageApiVersion: "1.1",
    clientId: "tradingview.com",
    userId: "public_user_id",
    fullscreen: false,
    autosize: true,
    studiesOverrides: {},
  };

  const colors = {
    bg: theme === "dark" ? dark : light,
    line: theme === "dark" ? "#BBBBBB" : "#111111",
  };

  const { data: marketConfig } = useMarketConfigQuery({ market });

  useEffect(() => {
    const timezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Tehran";

    if (!marketConfig) {
      return;
    }
    setIsLoading(true);
    // Dynamically load the TradingView script
    const scriptId = "tradingview-widget-script";
    const existingScript = document.getElementById(scriptId);
    const interval = localStorage.getItem("tv-chart-interval");

    function createWidget() {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore

      const TradingView = window.TradingView;
      if (!TradingView || !TradingView.widget) {
        console.warn("TradingView.widget is not available on window");
        return;
      }
      const widgetOptions: ChartingLibraryWidgetOptions = {
        symbol: defaultProps.symbol as string,
        datafeed: datafeed(marketConfig),
        interval: interval
          ? (+interval as unknown as ResolutionString)
          : (defaultProps.interval as ChartingLibraryWidgetOptions["interval"]),
        container: chartContainerRef.current,
        library_path: defaultProps.libraryPath as string,
        locale: getLanguageFromURL() || "en",
        disabled_features: [
          "use_localstorage_for_settings",
          "header_fullscreen_button",
        ],
        enabled_features: ["study_templates"],
        charts_storage_url: defaultProps.chartsStorageUrl,
        charts_storage_api_version: defaultProps.chartsStorageApiVersion,
        client_id: defaultProps.clientId,
        user_id: defaultProps.userId,
        fullscreen: defaultProps.fullscreen,
        autosize: defaultProps.autosize,
        studies_overrides: defaultProps.studiesOverrides,
        theme: theme as ThemeName,
        custom_css_url: "/static/style.css",
        toolbar_bg: colors.bg,
        loading_screen: {
          backgroundColor: "transparent",
          foregroundColor: "transparent",
        },
        timezone: timezone as ChartingLibraryWidgetOptions["timezone"],

        overrides: {
          ["symbolWatermarkProperties.color"]: colors.bg,
          ["paneProperties.backgroundType"]: "solid",
          ["paneProperties.background"]: colors.bg,
          ["paneProperties.horzGridProperties.style"]: 1,
          ["paneProperties.crossHairProperties.width"]: 1,
          ["paneProperties.crossHairProperties.style"]: 1,
        },
      };
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const tvWidget = new TradingView.widget(widgetOptions);

      tvWidget.onChartReady(() => {
        const chart = tvWidget.activeChart();
        setIsLoading(false);
        // ✅ Subscribe to interval changes
        chart.onIntervalChanged().subscribe(null, (newInterval: string) => {
          localStorage.setItem("tv-chart-interval", newInterval);
        });
      });
      tvWidget.headerReady().then(function () {
        const button = tvWidget.createButton({
          align: "right",
          useTradingViewStyle: false,
        });
        button.setAttribute("title", "fullscreen");
        button.addEventListener("click", function () {
          setIsFullscreen((isFullscreen) => !isFullscreen);
        });
        const svgString = `<div>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9.7675 8L12.6342 5.13333L15.5 8V0.5H8L10.8667 3.36667L8 6.23167L9.7675 7.99833V8ZM0.5 8L3.36667 10.8667L6.23167 8L8 9.76667L5.13333 12.6333L8 15.5H0.5V8Z"
                fill="${colors.line}"
              />
            </svg>
          </div>`;
        button.innerHTML = svgString;
      });

      return tvWidget;
    }

    let tvWidgetInstance: IChartingLibraryWidget | undefined;

    if (!existingScript) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "/static/charting_library/charting_library.js";
      script.type = "text/javascript";
      script.onload = () => {
        tvWidgetInstance = createWidget();
      };
      document.body.appendChild(script);
    } else {
      tvWidgetInstance = createWidget();
    }

    return () => {
      if (tvWidgetInstance) {
        tvWidgetInstance.remove();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marketConfig, theme]);

  return (
    <>
      {isLoading && (
        <div
          className={classNames(
            "flex justify-center items-center absolute inset-0",
            { "bg-default": theme === "dark" },
            { "bg-white": theme !== "dark" }
          )}
        >
          <CustomLoading />
        </div>
      )}
      <div
        ref={chartContainerRef}
        className={classNames("h-full", {
          "fixed inset-0 z-50": isFullscreen,
          relative: !isFullscreen,
        })}
      />
    </>
  );
};

export default TVChart;
