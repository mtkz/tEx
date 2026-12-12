import { OrderType, useMarketConfigQuery } from "@/queries";
import { formatWithCommas, getBaseAndQuoteFromPair } from "@/utils";
import { useState } from "react";
import { useTranslation } from "react-i18next";

type Limit = { minValue?: number; maxValue?: number };
type Limits = {
  priceLimit: Limit;
  amountLimit: Limit & { maxOrder?: number };
  totalLimit: Limit;
  stopLimit: Limit;
};

type FormSideValues = {
  price?: number | "";
  amount?: number | "";
  total?: number | "";
  stop?: number | "";
  amountUnit?: string;
};

type ErrorObject = {
  price?: string;
  amount?: string;
  total?: string;
  stop?: string;
};
function truncate(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.trunc(value * factor) / factor;
}

export function useOrderFormValidation(
  formValues: FormSideValues,
  limits: Partial<Limits>,
  market: string,
  orderType: OrderType
): { errors: ErrorObject; validate: () => boolean } {
  const { t } = useTranslation("spot");
  const [errors, setErrors] = useState<ErrorObject>({});
  const [validationTriggered, setValidationTriggered] =
    useState<boolean>(false);
  const { quote } = getBaseAndQuoteFromPair(market);
  const { data: marketConfig } = useMarketConfigQuery({ market });

  const pricePrecision = marketConfig?.pricePrecision;
  const quantityPrecision = marketConfig?.quantityPrecision;

  function checkLimit(
    field: keyof ErrorObject,
    { minValue, maxValue, maxOrder }: Limit & { maxOrder?: number },
    errorObj: ErrorObject
  ) {
    const raw = formValues[field];
    const num = Number(raw);
    // let _maxValue: string | undefined;
    let _minValue: string | undefined;
    let _maxOrder: string | undefined;

    if (formValues.amountUnit === quote) {    // if (maxValue) _maxValue = truncateToPrecision(maxValue, 4);
      if (minValue) _minValue = formatWithCommas(truncate(minValue, pricePrecision ?? 2));
      if (maxOrder) _maxOrder = formatWithCommas(truncate(maxOrder, pricePrecision ?? 2));
    } else {
      if (minValue) _minValue = formatWithCommas(truncate(minValue, quantityPrecision ?? 4));
      if (maxOrder) _maxOrder = formatWithCommas(truncate(maxOrder, quantityPrecision ?? 4));
    }
    if (raw === undefined || raw === null || raw === "" || raw === 0) {
      console.log({ field, raw })
      errorObj[field] = `${t("this-field-is-required")}`;
    } else if (isNaN(num)) {
      errorObj[field] = `${t("invalid-number")}`;
    } else if (minValue !== undefined && num < minValue) {
      errorObj[field] =
        `${t("this-field-less-than-validation", { min: _minValue })}`;
    } else if (maxOrder !== undefined && num > maxOrder) {
      errorObj[field] =
        `${t("max-order-is", { max: _maxOrder })}`;
    }
    else if (maxValue !== undefined && num > maxValue) {
      errorObj[field] = `${t("balance-is-not-enough")}`;
    } else {
      errorObj[field] = undefined;
    }
    return errorObj;
  }

  function validate() {
    let nextErrors: ErrorObject = {};
    if (orderType !== OrderType.MARKET && orderType !== OrderType.STOP_MARKET) {
      nextErrors = checkLimit(
        "price",
        limits.priceLimit || {},
        nextErrors
      );
    }
    nextErrors = checkLimit(
      "amount",
      limits.amountLimit || {},
      nextErrors
    );
    nextErrors = checkLimit(
      "total",
      limits.totalLimit || {},
      nextErrors
    );
    if (orderType === OrderType.STOP_LIMIT || orderType === OrderType.STOP_MARKET)
      nextErrors = checkLimit(
        "stop",
        limits.stopLimit || {},
        nextErrors
      );
    setErrors(nextErrors);

    setValidationTriggered(true);
    return Object.values(nextErrors).every((v) => !v);
  }

  return {
    errors: validationTriggered ? errors : {},
    validate,
  };
}
