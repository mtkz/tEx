import type { Metadata } from "next";

interface OgOptions {
  title: string;
  description: string;
  url?: string;
  image?: string; // optional override;
  locale: string
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://anytrade.io'
const DEFAULT_LOCALE = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || 'fa'

export function buildOgMetadata({
  title,
  locale,
  description,
  url = '',
  image = '',
}: OgOptions): Metadata {

  const imagePath = image
    ? image
    : locale === DEFAULT_LOCALE
      ? "/og-default-fa.png"
      : "/og-default.png";

  const absoluteImageUrl = `${BASE_URL}${imagePath}`;

  const absoluteUrl = `${BASE_URL}${locale === DEFAULT_LOCALE ? '' : '/en'}${url}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: absoluteUrl,
      siteName: locale === DEFAULT_LOCALE ? 'اِنی‌ترید | AnyTrade' : 'AnyTrade',
      locale: locale === DEFAULT_LOCALE ? "fa_IR" : "en_US",
      type: "website",
      images: [
        {
          url: absoluteImageUrl,
          width: 600,
          height: 315,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteImageUrl],
    },
  };
}