"use client";

import dynamic from "next/dynamic";

const TexApp = dynamic(() => import("@/components/TexApp"), { ssr: false });

export default function TexPageClient({ locale }: { locale: string }) {
  return <TexApp locale={locale} />;
}