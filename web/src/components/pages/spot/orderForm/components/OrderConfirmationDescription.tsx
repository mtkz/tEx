import { OrderSide, OrderType } from "@/queries";
import React from "react";
import { useTranslation } from "react-i18next";
import { FormValues } from "./OrderForm";
import { getBaseAndQuoteFromPair } from "@/utils";
interface Props {
  orderType?: OrderType;
  side: OrderSide;
  formValues?: FormValues;
  market: string;
  amount: string;
}
const OrderConfirmationDescription = ({
  orderType,
  side,
  formValues,
  market,
  amount,
}: Props) => {
  const { t } = useTranslation("spot");
  const { base, quote } = getBaseAndQuoteFromPair(market);

  switch (orderType) {
    case OrderType.LIMIT:
      return (
        <p className="text-sm !font-medium text-justify ">
          {t("limit-confirmation-message", {
            side: side === OrderSide.BUY ? t("buy") : t("sell"),
            amount: amount,
            price: formValues?.[side].price,
            base,
            quote,
          })}
        </p>
      );
    case OrderType.STOP_LIMIT:
      return (
        <p className="text-sm !font-medium text-justify">
          {t("stop-limit-confirmation-message", {
            side: side === OrderSide.BUY ? t("buy") : t("sell"),
            stop: formValues?.[side].stop,
            price: formValues?.[side].price,
            amount: amount,
            base,
            quote,
          })}
        </p>

        // <div className="text-sm !font-medium flex flex-wrap">
        //   <span className="shrink-0">{t("stop-limit-confirmation-message-sec1")}</span>
        //   <div className="inline-flex rtl:flex-row-reverse items-center">
        //     <span>{stop}</span>
        //     <span className="mx-1">{quote}</span>
        //   </div>
        //   <span className="shrink-0">
        //     {t("stop-limit-confirmation-message-sec2")}
        //   </span>
        //   <div className="inline-flex rtl:flex-row-reverse items-center">
        //     <span>{price}</span>
        //     <span className="mx-1">{quote}</span>
        //   </div>
        //   <span className="shrink-0">
        //     {t("stop-limit-confirmation-message-sec3", {
        //       side: side === OrderSide.BUY ? t("buy") : t("sell"),
        //     })}
        //   </span>
        //   <div className="inline-flex rtl:flex-row-reverse items-center">
        //     <span>{amount}</span>
        //     <span className="mx-1">{base}</span>
        //   </div>
        //   <span className="shrink-0">{t("stop-limit-confirmation-message-sec4")}</span>
        // </div>
      );
    case OrderType.STOP_MARKET:
      return (
        <p className="text-sm !font-medium text-justify">
          {t("stop-market-confirmation-message", {
            side: side === OrderSide.BUY ? t("buy") : t("sell"),
            base,
            price: formValues?.[side].price,
            quote,
            amount: amount,
            stop: formValues?.[side].stop,
          })}
        </p>
      );
    case OrderType.MARKET:
      return (
        <p className="text-sm !font-medium text-justify">
          {t("market-confirmation-message", {
            side: side === OrderSide.BUY ? t("buy") : t("sell"),
            amount: amount,
            base,
          })}{" "}
        </p>
      );
    default:
      return null;
  }
};

export default OrderConfirmationDescription;

// "limit-confirmation-message-sec1": "یک سفارش محدود (Limit Order) با قیمت",
  // "limit-confirmation-message-sec2": "برای {{side}} ",
  // "limit-confirmation-message-sec3": "ثبت می‌شود.",
    
  // "stop-limit-confirmation-message-sec1": "وقتی قیمت بازار به ",
  // "stop-limit-confirmation-message-sec2": "(قیمت فعال‌سازی) برسد، یک سفارش محدود (Limit Order) با قیمت ",
  // "stop-limit-confirmation-message-sec3": "برای {{side}}",
  // "stop-limit-confirmation-message-sec4": "ثبت می‌شود.",
