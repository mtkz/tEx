import initTranslations from "@/app/i18n";
import { FooterWrapper } from "@/components/layouts/footer/FooterWrapper";
import TopMoverSection from "@/components/pages/markets/components/topMovers/TopMoverSection";
import { buildPageMetadata } from "@/lib/metadata";
import { Metadata } from "next";
import { ReactNode } from "react";

interface PageProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata(props:PageProps): Promise<Metadata> {
  return buildPageMetadata({
    ...props,
    pageKey: "marketPage",

  });
}

export default async function MarketsLayout({ children, params }: PageProps) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, ["markets"]);

  return (
    <>
      <main className="marketLayout py-20 px-4 min-h-screen max-w-[1440px] m-auto lg:px-[104px] lg:pt-[124px] dark:bg-background bg-white">
        <h1 className="text-5xl-semibold mb-8">{t("markets")}</h1>
        <TopMoverSection />
        {children}
      </main>
      <FooterWrapper />
    </>

  );
}
