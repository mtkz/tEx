import Eye from "@iconify-icons/solar/eye-bold";
import EyeOff from "@iconify-icons/solar/eye-closed-bold";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";
import { useHideAssetsStore } from "../../components/useHideAssetStore";
import Balance, { BalanceClassNamesT } from "./Balance";
import { cn } from "@/lib/utils";

type ClassNames = {
  base?: string
  headWrapper?: string
  eyeIcon?: string,
  balanceWrapper?: BalanceClassNamesT
}

interface EstimatedBalanceProps {
  classNames?: ClassNames
}

const EstimatedBalance: React.FC<EstimatedBalanceProps> = ({classNames}) => {
  const { t } = useTranslation("dashboard");

  const { isHidden, toggleHide } = useHideAssetsStore();

  return (
    <div className={cn("flex flex-col gap-1", classNames?.base)}>
      <div className={cn("flex items-center gap-1 text-content4-foreground", classNames?.headWrapper)}>
        <span>{t("estimated-balance")}</span>
        <div role="button" aria-label="hide and show" onClick={toggleHide}>
          <Icon icon={isHidden ? EyeOff : Eye} width={20} height={20} className={cn(classNames?.eyeIcon)}/>
        </div>
      </div>

      <Balance classNames={classNames?.balanceWrapper}/>
    </div>
  );
};

export default EstimatedBalance;
