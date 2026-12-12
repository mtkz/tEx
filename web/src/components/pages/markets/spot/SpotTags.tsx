import { useSpotTagsQuery } from "@/queries";
import { Tab, Tabs } from "@heroui/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React from "react";
import { useTranslation } from "react-i18next";

const SpotTags = () => {
  const { t, i18n:{language} } = useTranslation("markets");
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const { data } = useSpotTagsQuery();

  if (!data) {
    return;
  }
  const currentTag = searchParams.get("tag") || "all";

  const handleTabChange = (key: React.Key) => {
    const url = `${pathname}${key !== 'all' ? `?tag=${String(key)}` : ''}`;
    router.push(url);
  };

  return (
    <Tabs
      selectedKey={currentTag}
      key={"light"}
      aria-label="markets"
      variant={"light"}
      classNames={{ tab: "text-sm" }}
      onSelectionChange={handleTabChange}
    >
      <Tab key={"all"} title={t("all")} value={""} />
      {data.tags.map((tag) => (
        <Tab key={tag.slug} title={language === 'fa' ? tag.titleFa : tag.titleEn} value={tag.slug} />
      ))}
    </Tabs>
  );
};

export default SpotTags;
