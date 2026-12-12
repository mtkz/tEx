'use client';
import type { CSSProperties } from "react";

type Props = {
  className?: string;
  style?: CSSProperties;
  width?: number | string;
  height?: number | string;
  circle?: boolean;
};

export function Skeleton({ className, style, width, height, circle }: Props) {
  const merged: CSSProperties = {
    width: width ?? "100%",
    height: height ?? 12,
    ...style,
  };
  return (
    <span
      className={`skeleton ${circle ? "skeleton-circle" : ""} ${className ?? ""}`}
      style={merged}
      aria-hidden
    />
  );
}

export function SkeletonLines({ count = 3, height = 12 }: { count?: number; height?: number }) {
  return (
    <div className="loading-block">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} height={height} width={i === count - 1 ? "60%" : "100%"} />
      ))}
    </div>
  );
}

export function SkeletonRows({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="loading-block">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 8 }}>
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} height={12} />
          ))}
        </div>
      ))}
    </div>
  );
}
