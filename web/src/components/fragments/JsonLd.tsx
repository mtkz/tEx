"use client";

import Script from "next/script";

export default function JsonLd<T>({ data, id }: { data: T; id: string }) {
  return (
    <Script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}