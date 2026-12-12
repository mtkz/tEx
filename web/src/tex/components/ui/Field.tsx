'use client';
import type { ReactNode } from "react";

type Props = { label: string; children: ReactNode; hint?: string };

export function Field({ label, children, hint }: Props) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint ? <span className="muted small">{hint}</span> : null}
    </label>
  );
}
