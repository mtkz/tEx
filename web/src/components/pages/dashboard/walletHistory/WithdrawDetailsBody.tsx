import CustomLoading from "@/components/elements/CustomLoading";
import { useTranslation } from "react-i18next";
import Stepper from "./Stepper";
import WithdrawStatus from "./WithdrawStatus";
import { CryptoWithdrawDetails } from "./CryptoWithdrawDetails";
import { FiatWithdrawDetails } from "./FiatWithdrawDetails";
import { WithdrawResponseT } from "@/queries/dashboard/withdrawQuery";

interface Props {
  data: WithdrawResponseT | undefined;
  isLoading: boolean
}

const WithdrawDetailsBody = ({ data, isLoading }: Props) => {

  const { t } = useTranslation("dashboard");

  if (isLoading) {
    return <CustomLoading />;
  }

  if (!data) {
    return;
  }

  return (
    <div className="flex flex-col w-full">
      <div className="w-full flex flex-col items-center gap-1 mb-10">
        <span className="text-sm text-content4-foreground"> {t("amount")}</span>

        <div className="text-2xl !font-semibold text-default-foreground rtl:flex-row-reverse flex gap-1">
          <span>{data.amount}</span>
          <span>{data.currency.symbol}</span>
        </div>

        <WithdrawStatus status={data.status} />
      </div>

      {(data.status !== "Succeeded" && data.status !== "Canceled") && (
        <Stepper status={data.status} createdAt={data.createdAt} />
      )}

      <div className="flex flex-col gap-4 w-full">
        {
          data.currency.symbol === 'IRT'
            ?
            <FiatWithdrawDetails data={data} />
            :
            <CryptoWithdrawDetails data={data} />
        }
      </div>
    </div>
  );
};

export default WithdrawDetailsBody;
