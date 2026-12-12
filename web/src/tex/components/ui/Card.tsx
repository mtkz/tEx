'use client';
import type { ReactNode } from "react";

type Props = { title?: string; children: ReactNode; className?: string };

export function Card({ title, children, className }: Props) {
  return (
    <section className={["card", className ?? ""].filter(Boolean).join(" ")}>
      {title ? <h3>{title}</h3> : null}
      {children}
    </section>
  );
}
