'use client';
import { useMemo } from "react";

type Props = {
  values: number[];
  width?: number;
  height?: number;
  className?: string;
};

export function LineChart({ values, width = 640, height = 220, className }: Props) {
  const { path, up } = useMemo(() => {
    if (values.length < 2) return { path: "", min: 0, max: 0, up: true };
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const step = width / (values.length - 1);
    const pts = values.map((v, i) => {
      const x = i * step;
      const y = height - ((v - min) / range) * (height - 8) - 4;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    });
    return { path: `M ${pts.join(" L ")}`, min, max, up: values[values.length - 1] >= values[0] };
  }, [values, width, height]);

  if (values.length < 2) {
    return <div className={`flex items-center justify-center text-muted text-sm ${className ?? ""}`} style={{ width, height }}>No chart data yet</div>;
  }

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} preserveAspectRatio="none">
      <defs>
        <linearGradient id="lineFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={up ? "var(--up)" : "var(--down)"} stopOpacity="0.25" />
          <stop offset="100%" stopColor={up ? "var(--up)" : "var(--down)"} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} L ${width},${height} L 0,${height} Z`} fill="url(#lineFill)" />
      <path d={path} fill="none" stroke={up ? "var(--up)" : "var(--down)"} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
