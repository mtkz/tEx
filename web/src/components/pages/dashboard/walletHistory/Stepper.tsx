import moment from "moment";
import React from "react";
import { useTranslation } from "react-i18next";
import Step from "./Step";
import { WithdrawStatus } from "@/queries";

interface Props {
  status: WithdrawStatus;
  createdAt: string;
}

enum WithdrawStatusEnum {
  "Submitted",
  "Pending",
  "Succeeded",
  "Canceled"
}

const Stepper = ({ status, createdAt }: Props) => {
  const { t } = useTranslation("dashboard");
  const statusVal = WithdrawStatusEnum[status];

  const steps = [
    {
      title: t("withdraw-submitted"),
      subTitle: moment.unix(+createdAt).local().format("YYYY-MM-DD HH:mm:ss"),
      status: "Submitted",
      isActive: statusVal >= WithdrawStatusEnum.Submitted,
      edgeIsActive: statusVal >= WithdrawStatusEnum.Pending,
    },
    {
      title: t("system-processing"),
      status: "Pending",
      isActive: statusVal >= WithdrawStatusEnum.Pending,
      edgeIsActive: statusVal >= WithdrawStatusEnum.Succeeded,
    },
    {
      title: t("withdraw-completed"),
      status: "Succeeded",
      isActive: statusVal >= WithdrawStatusEnum.Succeeded,
      edgeIsActive: false,
    },
  ];
  return (
    <div className="flex flex-col w-full">
      {steps.map((step, index) => (
        <Step hasEdge={index < steps.length - 1} {...step} key={step.status} />
      ))}
    </div>
  );
};

export default Stepper;
