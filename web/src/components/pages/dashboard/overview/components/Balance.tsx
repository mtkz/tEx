import React from "react";
import { useAssets } from "../../components/useAssets";
import { formatWithCommas, truncateToPrecision } from "@/utils";
import { useHideAssetsStore } from "../../components/useHideAssetStore";
import MaskedValue from "../../components/MaskedValue";
import { cn } from "@/lib/utils";

export type BalanceClassNamesT = {
  base?: string,
  amount?: string,
  symbol?: string
  equal?: string
}

interface BalanceProps {
  classNames?: BalanceClassNamesT
}

const Balance: React.FC<BalanceProps> = ({classNames}) => {
  const { totalValue } = useAssets();
  const { isHidden } = useHideAssetsStore();
  return (
    <div className={cn("flex flex-col rtl:items-start", classNames?.base)}>
      <div className="space-x-0.5">
        <MaskedValue
          className={cn("text-xl !font-semibold", classNames?.amount)}
          value={formatWithCommas(truncateToPrecision(totalValue, 2))}
          isHidden={isHidden}
        />

        <span className={cn(classNames?.symbol)}>USDT</span>
      </div>
      <span className={cn("text-xs text-content4-foreground", classNames?.equal)}>
        =$ 
        <MaskedValue
          value={formatWithCommas(truncateToPrecision(totalValue, 2))}
          isHidden={isHidden}
          className="px-0.5"
        />
      </span>
    </div>
  );
};

export default Balance;
