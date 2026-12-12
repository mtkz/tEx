import TexPageClient from "@/components/TexPageClient";

export default async function Page({ params }: { params?: Promise<{ locale: string }> }) {
  const resolved = params ? await params : { locale: "fa" };
  return <TexPageClient locale={resolved.locale ?? "fa"} />;
}
