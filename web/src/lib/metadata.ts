import { buildOgMetadata } from "./og";
import initTranslations from "@/app/i18n";

interface BuildPageMetadataOptions {
  params: Promise<{ locale: string }>;
  namespace?: string; // default head.json
  pageKey: string;    // example: "homePage"
  url?: string;
  image?: string;
}

export async function buildPageMetadata({
  params,
  pageKey,
  namespace = "head",
  url,
  image,
}: BuildPageMetadataOptions) {
  const { locale } = await params;

  const { t } = await initTranslations(locale, [namespace]);

  const title = t(`${pageKey}.title`);
  const description = t(`${pageKey}.description`);

  return buildOgMetadata({
    title,
    description,
    locale,
    url,
    image,
  });
}