import { useMarketConfigQuery } from "@/queries";
import {
  formatWithCommas,
  getBaseAndQuoteFromPair,
  truncateToPrecision,
} from "@/utils";
import { useTranslation } from "react-i18next";
import { OrderBookRowT } from "./useOrderBookMsg";

const OrderTooltipContent = ({
  row,
  market,
}: {
  row: OrderBookRowT;
  market: string;
}) => {

  market = market.toUpperCase()
  const { t } = useTranslation("spot");
  const { data: marketConfig } = useMarketConfigQuery({ market });
  const pricePrecision = marketConfig?.pricePrecision ?? 2;
  const quantityPrecision = marketConfig?.quantityPrecision ?? 2;
  const { base, quote } = getBaseAndQuoteFromPair(market);

  return (
    <div className="flex flex-col gap-0.5 w-[200px]">
      <div className="flex justify-between w-full">
        <span className="text-xs">{t("avg-price")}</span>
        <span className="text-xs">
          {formatWithCommas(truncateToPrecision(row[6], pricePrecision))}
        </span>
      </div>

      <div className="flex justify-between w-full">
        <span className="text-xs">{t("sum-base", { base })}</span>
        <span className="text-xs">
          {formatWithCommas(truncateToPrecision(row[4], quantityPrecision))}
        </span>
      </div>

      <div className="flex justify-between w-full">
        <span className="text-xs">{t("sum-quote", { quote })}</span>
        <span className="text-xs">
          {formatWithCommas(truncateToPrecision(row[5], pricePrecision))}
        </span>
      </div>
    </div>
  );
};

export default OrderTooltipContent;
