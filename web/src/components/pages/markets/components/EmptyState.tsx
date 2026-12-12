import Image from "next/image";
import React from "react";
import HandsImg from "public/assets/images/Hand Stars.png";
import { useTranslation } from "react-i18next";
import { Button, Link } from "@heroui/react";
import { ROUTES } from "@/utils/routes";

const EmptyState = () => {
  const { t } = useTranslation("markets");
  return (
    <div className="flex flex-col items-center gap-10 w-[387px]">
      <Image src={HandsImg} width={128} height={128} alt={t("go-to-market")} />

      <Button
        fullWidth
        size="lg"
        className={"dark:bg-default bg-default-200"}
        as={Link}
        href={ROUTES.market}
      >
        {t("go-to-market")}
      </Button>
    </div>
  );
};

export default EmptyState;
