'use client';
import { useId, useEffect, useRef } from "react";
import { useTheme } from "../shared/theme";

type Props = {
  symbol: string;
  height?: number;
};

declare global {
  interface Window {
    TradingView?: any;
  }
}

export function TradingViewChart({ symbol, height = 420 }: Props) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, "_");
  const containerId = `tv_${id}`;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.id = containerId;
    container.innerHTML = "";

    const createWidget = () => {
      if (!window.TradingView || !containerRef.current) return;
      new window.TradingView.widget({
        autosize: true,
        symbol: `BYBIT:${symbol}`,
        interval: "15",
        timezone: "Etc/UTC",
        theme: theme === "dark" ? "dark" : "light",
        style: "1",
        locale: "en",
        toolbar_bg: theme === "dark" ? "#131722" : "#f1f3f6",
        enable_publishing: false,
        allow_symbol_change: true,
        hide_side_toolbar: false,
        details: true,
        hotlist: false,
        calendar: false,
        container_id: containerId,
      });
    };

    if (window.TradingView) {
      createWidget();
      return () => {
        if (container) container.innerHTML = "";
      };
    }

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/tv.js";
    script.async = true;
    script.onload = createWidget;
    document.head.appendChild(script);

    return () => {
      if (container) container.innerHTML = "";
    };
  }, [symbol, theme, containerId]);

  return (
    <div className="tv-chart-wrap" style={{ height }}>
      <div ref={containerRef} className="tv-chart" style={{ height: "100%", width: "100%" }} />
    </div>
  );
}