import initTranslations from "@/app/i18n";
import { CustomTabs } from "@/components/elements";
import { CustomCard } from "@/components/elements/CustomCard";
import { ROUTES } from "@/utils/routes";
import { CardBody } from "@heroui/react";
import React from "react";

const layout = async ({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  const { t } = await initTranslations(locale, ["dashboard"]);

  const tabs = [
    {
      key: ROUTES.walletHistory("deposit"),
      title: t("deposit"),
      href: ROUTES.walletHistory("deposit"),
    },
    {
      key: ROUTES.walletHistory("withdrawal"),
      title: t("withdrawal"),
      href: ROUTES.walletHistory("withdrawal"),
    },
  ];

  return (
    <main>
      <CustomCard>
        <CardBody className="py-8 px-4">
          <CustomTabs items={tabs} asLink size="lg" />
          <div className="w-full pt-10"> {children}</div>
        </CardBody>
      </CustomCard>
    </main>
  );
};

export default layout;
