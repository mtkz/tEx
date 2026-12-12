'use client';
import type { ReactNode } from "react";

type Props = { children: ReactNode; tone?: "neutral" | "up" | "down" };

export function Badge({ children, tone = "neutral" }: Props) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
