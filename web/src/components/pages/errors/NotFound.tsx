"use client";

import { CustomButton } from "@/components/elements/CustomButton";
import { ROUTES } from "@/utils/routes";
import Image from "next/image";
import Link from "next/link";
import NotFoundImg from "public/assets/images/404 error.png";
import { useTranslation } from "react-i18next";

const NotFoundPage = () => {
  const { t } = useTranslation("common");

  return (
    <div className="h-full w-full flex flex-col justify-center items-center gap-6 p-10">
      <div className="relative">
        <Image
          width={480}
          height={480}
          src={NotFoundImg}
          alt={t("not-found-description")}
        />

        <div className="absolute bg-primary-300 -z-10 w-[522px] h-[280px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 blur-2xl rounded-full rotate-12 opacity-40" />
      </div>

      <span className="text-2xl !font-semibold text-center max-w-[320px]">
        {t("not-found-description")}
      </span>

      <CustomButton
        as={Link}
        href={ROUTES.home}
        variant="solid"
        color="primary"
      >
        {t("go-to-home")}
      </CustomButton>
    </div>
  );
};

export default NotFoundPage;
