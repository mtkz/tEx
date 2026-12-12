import { OrderSide, OrderType, useMarketConfigQuery } from "@/queries";
import { getBaseAndQuoteFromPair, truncateToPrecision } from "@/utils";
import { Checkbox } from "@heroui/react";
import classNames from "classnames";
import { useTranslation } from "react-i18next";
import OrderConfirmationDescription from "./OrderConfirmationDescription";
import OrderConfirmationItem from "./OrderConfirmationItem";
import { FormValues } from "./OrderForm";
import { usePriceStore } from "../../priceStore";

interface Props {
  side: OrderSide;
  market: string;
  orderType?: OrderType;
  formValues?: FormValues;
  estFee?: string
  isHidden?: boolean;
  onHide?: (val: boolean) => void;
}

const OrderConfirmationContent = ({
  market,
  side,
  orderType,
  formValues,
  isHidden,
  onHide,
  estFee
}: Props) => {
  const { data: marketConfig } = useMarketConfigQuery({ market });
  const { initialPrice } = usePriceStore();
  const { base, quote } = getBaseAndQuoteFromPair(market);
  const isQuote = formValues?.[side].amountUnit === quote;

  const { t } = useTranslation("spot");
  function renderOrderType() {
    if (!orderType) return null;
    const renderSide = side === OrderSide.BUY ? t("buy") : t("sell");
    const renderType = t(orderType.toLowerCase());

    return `${renderType}/${renderSide}`;
  }

  const amount = truncateToPrecision(
    formValues?.[side].amount && initialPrice && isQuote
      ? formValues?.[side].amount / initialPrice
      : (formValues?.[side].amount ?? 0),
    marketConfig?.quantityPrecision ?? 0
  );

  return (
    <div className="flex flex-col w-full">
      <span className="text-base-bold">
        {base}/{quote}
      </span>
      <div
        className={classNames("px-2 py-0.5 rounded-small w-fit text-sm", {
          "bg-success/20 text-success": side === OrderSide.BUY,
          "bg-danger/20 text-danger": side === OrderSide.SELL,
        })}
      >
        {renderOrderType()}
      </div>

      <div className="flex flex-col gap-3 py-4">
        {(orderType === OrderType.STOP_LIMIT ||
          orderType === OrderType.STOP_MARKET) && (
          <OrderConfirmationItem
            label={t("stop-price")}
            value={`${formValues?.[side].stop}`}
          />
        )}

        <OrderConfirmationItem
          label={t("price")}
          value={
            orderType === OrderType.STOP_MARKET ||
            orderType === OrderType.MARKET ? (
              <span className="text-content4"> {t("market-price")}</span>
            ) : (
              formValues?.[side].price
            )
          }
        />
        <OrderConfirmationItem
          label={t("amount")}
          value={
            <div className="flex rtl:flex-row-reverse">
              <span>
                {(orderType === OrderType.STOP_MARKET ||
                  orderType === OrderType.MARKET) &&
                isQuote
                  ? "≃"
                  : ""}
              </span>
              <span>{amount} </span>
            </div>
          }
          unit={base}
        />
        <OrderConfirmationItem
          label={t("total")}
          value={
            <div className="flex rtl:flex-row-reverse">
              <span>
                {(orderType === OrderType.STOP_MARKET ||
                  orderType === OrderType.MARKET) &&
                !isQuote
                  ? "≃"
                  : ""}
              </span>
              <span>
                {truncateToPrecision(
                  formValues?.[side].total ?? 0,
                  marketConfig?.pricePrecision ?? 0
                )}{" "}
              </span>
            </div>
          }
          unit={quote}
        />
      </div>

      <div className="flex flex-col gap-6">
        <OrderConfirmationItem
          label={t("fee")}
          value={estFee}
          unit={side === OrderSide.BUY ? base : quote}
        />

        <OrderConfirmationDescription
          formValues={formValues}
          market={market}
          side={side}
          orderType={orderType}
          amount={amount}
        />

        <Checkbox
          isSelected={isHidden}
          onValueChange={onHide}
          size="md"
          radius="sm"
          color="primary"
          classNames={{
            wrapper: "border-default-500 border",
          }}
        >
          {t("dont-show-again")}
        </Checkbox>
      </div>
    </div>
  );
};

export default OrderConfirmationContent;
