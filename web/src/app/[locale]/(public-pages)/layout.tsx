import React from "react";
import { GeneralHeader } from "@/components/layouts";

export default function PublicPagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <GeneralHeader />
      {children}
    </>
  );
}