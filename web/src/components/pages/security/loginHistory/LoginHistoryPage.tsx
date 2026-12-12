"use client";

import { CustomButton } from "@/components/elements/CustomButton";
import { CustomCard } from "@/components/elements/CustomCard";
import { PageTitle } from "@/components/layouts/PageTitle";
import { useDeleteAllSessionsMutation } from "@/queries";
import { useTranslation } from "react-i18next";
import LoginHistoryTable from "./LoginHistoryTable";

const LoginHistoryPage = () => {
  const { t } = useTranslation("user");
  const { mutate } = useDeleteAllSessionsMutation();

  return (
    <main className="innerPage flex flex-col justify-center w-full">
      <PageTitle title={"user:loginHistory"} isLocalBackward />

      <CustomCard className="py-6 px-10 flex flex-col gap-6">
        <CustomButton
          variant="flat"
          color="danger"
          onClick={() => mutate()}
          className="w-fit"
        >
          {t("terminate-all")}
        </CustomButton>

        <LoginHistoryTable />
      </CustomCard>
    </main>
  );
};

export default LoginHistoryPage;
