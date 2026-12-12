"use client";
import Highcharts from "highcharts";
import "highcharts/modules/exporting";
import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";
import { useDepthChartMsg } from "./useDepthChartMsg";

interface Props {
  market: string;
}

const DepthChart = ({ market }: Props) => {
  const data = useDepthChartMsg({ market });
  const { theme } = useTheme();
  const chartRef = useRef<Highcharts.Chart | null>(null);

  const colors = {
    bg: theme === "dark" ? "#2A2E32" : "#FFFFFF",
    line: theme === "dark" ? "#52525B" : "#A1A1AA",
    bids: "#06BD86",
    asks: "#F44D54",
  };

  useEffect(() => {
    if (!chartRef.current) {
      // @ts-expect-error Highcharts is not typed correctly
      chartRef.current = Highcharts.chart("container", {
        chart: {
          type: "area",
          zooming: {
            type: "xy",
          },
          backgroundColor: colors.bg,
        },
        credits: { enabled: false },
        title: {
          text: "",
        },
        xAxis: {
          minPadding: 0,
          maxPadding: 0,
          lineColor: colors.line,
          tickColor: colors.line,
          labels: {
            style: {
              color: colors.line,
            },
          },
          plotLines: [
            {
              value: 0.1523,
              width: 1,
              label: {
                text: "Actual price",
                rotation: 90,
              },
            },
          ],
          title: {
            text: "Price",
          },
        },
        yAxis: [
          {
            lineColor: colors.line,
            tickColor: colors.line,
            lineWidth: 1,
            gridLineWidth: 0,
            title: null,
            tickWidth: 1,
            tickLength: 5,
            tickPosition: "inside",
            labels: {
              align: "left",
              x: 8,
              color: colors.line,
            },
          },
          {
            lineColor: colors.line,
            tickColor: colors.line,
            opposite: true,
            linkedTo: 0,
            lineWidth: 1,
            gridLineWidth: 0,
            title: null,
            tickWidth: 1,
            tickLength: 5,
            tickPosition: "inside",
            labels: {
              align: "right",
              x: -8,
              color: colors.line,
            },
          },
        ],
        legend: {
          enabled: false,
        },
        plotOptions: {
          series: { marker: { enabled: false } },
          area: {
            fillOpacity: 0.2,
            lineWidth: 1,
          },
        },
        tooltip: {
          headerFormat:
            '<span style="font-size=10px;">Price: ' + "{point.key}</span><br/>",
          valueDecimals: 2,
        },
        series: [
          {
            name: "Bids",
            data: data?.bids ?? [],
            color: colors.bids,
          },
          {
            name: "Asks",
            data: data?.asks ?? [],
            color: colors.asks,
          },
        ],
        exporting: {
          enabled: false,
        },
      });
    }
    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (chartRef.current && data) {
      chartRef.current.series[0].setData(data.bids ?? [], false);
      chartRef.current.series[1].setData(data.asks ?? [], false);

      chartRef.current.update({
        chart: {
          backgroundColor: theme === "dark" ? "#2A2E32" : "#FFFFFF",
        },
      });
      chartRef.current.redraw();
    }
  }, [data, theme]);

  return <div className="h-full" id="container"></div>;
};

export default DepthChart;
