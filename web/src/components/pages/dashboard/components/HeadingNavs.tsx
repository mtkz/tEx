import { CustomButton } from "@/components/elements/CustomButton";
import { DepositNav } from "@/components/layouts/header/components/transationNav/DepositNav";
import { WithdrawalNav } from "@/components/layouts/header/components/transationNav/WithdrawalNav";
import { ROUTES } from "@/utils/routes";
import Link from "next/link";

import { useTranslation } from "react-i18next";

interface Props {
  type: "spot" | "overview";
}

const HeadingNavs = ({ type }: Props) => {
  const { t } = useTranslation("dashboard");

  return (
    <div className="flex gap-4 [&>*]:flex-1">
      <DepositNav color="secondary" />
      <WithdrawalNav />
      <CustomButton
        as={Link}
        href={ROUTES.spotTrade()}
        size="md"
        variant='bordered'
      >
        {t('common:trade')}
      </CustomButton>
      <CustomButton
        as={Link}
        href={ROUTES.convert()}
        size="md"
        variant='bordered'
      >
        {t('common:convert')}
      </CustomButton>
      {/* 
      <Button
        variant="bordered"
        color="default"
        className="border-foreground w-[114px]"
        href={ROUTES.transfer}
        as={Link}
      >
        {t("transfer")}
      </Button> */}

      {type === "spot" && (
        <CustomButton
          variant="bordered"
          size="md"
          color="default"
          as={Link}
          href={ROUTES.orderHistory("open-order")}
        >
          {t("order-history")}
        </CustomButton>
      )}
    </div>
  );
};

export default HeadingNavs;
