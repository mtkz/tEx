import initTranslations from "@/app/i18n";
import { GeneralHeader } from "@/components/layouts";
import { SideNavbar } from "@/components/layouts/SideNavbar";
import { ROUTES } from "@/utils/routes";
import doc from "@iconify-icons/solar/document-bold-duotone";
import graph from "@iconify-icons/solar/graph-bold-duotone";
import wallet from "@iconify-icons/solar/wallet-money-bold-duotone";

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

enum DASHBOARD_KEYS {
    OVERVIEW = 'dashboard-overview',
    SPOT = 'dashboard-spot',
    HISTORY = 'wallet-history',
}

export default async function DashboardLayout({ children, params }: Props) {
  const { locale } = await params;
  const { t } = await initTranslations(locale, ["dashboard"]);

  const navItems = [
    {
      key: DASHBOARD_KEYS.OVERVIEW,
      href: ROUTES.dashboardOverview,
      label: t("overview"),
      icon: wallet,
    },
    {
      key: DASHBOARD_KEYS.SPOT,
      href: ROUTES.dashboardSpot,
      label: t("spot"),
      description: `${t("maker")} 0% / ${t("taker")} 0%`,
      icon: graph,
    },
    {
      key: DASHBOARD_KEYS.HISTORY,
      href: ROUTES.walletHistory("deposit"),
      label: t("wallet-history"),
      icon: doc,
    },
  ];
  return (
    <>
      <GeneralHeader />
      <div className="protected-page-layout">
        <SideNavbar navList={navItems} />

        {children}
      </div>
    </>
  );
}
