'use client';
import type { ReactNode } from "react";

type Props = { kind?: "error" | "info" | "success"; children: ReactNode };

export function Alert({ kind = "info", children }: Props) {
  return <div className={`alert ${kind}`}>{children}</div>;
}
