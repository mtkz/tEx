import initTranslations from "@/app/i18n";
import { CustomCard } from "@/components/elements/CustomCard";
import { PageTitle } from "@/components/layouts/PageTitle";
import { LayoutTabsWrapper } from "@/components/pages/dashboard/spot/components/LayoutTabsWrapper";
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
      key: ROUTES.orderHistory("open-order"),
      title: t("open-order"),
      href: ROUTES.orderHistory("open-order"),
    },
    {
      key: ROUTES.orderHistory("order-history"),
      title: t("order-history"),
      href: ROUTES.orderHistory("order-history"),
    },
    {
      key: ROUTES.orderHistory("convert-history"),
      title: t("convert-history"),
      href: ROUTES.orderHistory("convert-history"),
    },
    {
      key: ROUTES.orderHistory("trade-history"),
      title: t("trade-history"),
      href: ROUTES.orderHistory("trade-history"),
    },
  ];

  return (
    <main className="innerPage">
      <PageTitle title="dashboard:order-history" link={ROUTES.dashboardSpot} />
      <CustomCard>
        <CardBody className="py-8 px-4">
          <LayoutTabsWrapper tabs={tabs}/>
          <div className="w-full pt-10">{children}</div>
        </CardBody>
      </CustomCard>
    </main>
  );
};

export default layout;
