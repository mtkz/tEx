import { OrderSide, OrderType } from "@/queries";
import type { MarketConfig } from "@/queries/spot/useMarketConfigQuery";

// import { TFunction } from "i18next";
// import { useTranslation } from "react-i18next";
// import * as yup from "yup";

// LIMIT
//   buy
//     price > priceMinimum
//     quantityMinimum < amount < maxBuy(quoteAvbl / price)
//     total < quoteAvbl
//   sell
//     price > priceMinimum
//     base unit => quantityMinimum < amount < baseAvbl
//     quote unit => amount < maxSell(baseAvbl * price)
//     total < maxSell(baseAvbl * price)

// MARKET
//   buy
//     quantityMinimum < amount < maxBuy(quoteAvbl / price)
//   sell
//     base unit => quantityMinimum < amount < baseAvbl
//     quote unit => amount < maxSell(baseAvbl * price)

// buy required params: priceMinimum, quantityMinimum, quoteAvbl, base
// sell required params: priceMinimum, quantityMinimum, baseAvbl, base

// function createPriceSchema(
//   t: TFunction<"spot", undefined>,
//   marketConfig?: MarketConfig,
//   orderType?: OrderType
// ) {
//   return yup.object().shape({
//     value: yup
//       .number()
//       .typeError(t("price-must-be-number"))
//       .positive(t("price-must-be-positive"))
//       .min(
//         marketConfig?.priceMinimum ?? 0,
//         t("price-min", { min: marketConfig?.priceMinimum })
//       )
//       .when([], {
//         is: () =>
//           orderType === OrderType.STOP_MARKET || orderType === OrderType.MARKET,
//         then: (schema) => schema.notRequired(),
//         otherwise: (schema) => schema.required(t("price-required")),
//       }),
//     unit: yup.string().when([], {
//       is: () =>
//         orderType === OrderType.STOP_MARKET || orderType === OrderType.MARKET,
//       then: (schema) => schema.notRequired(),
//       otherwise: (schema) => schema.required(t("unit-required")),
//     }),
//   });
// }

// function createSellAmountSchema(
//   t: TFunction<"spot", undefined>,
//   base: string,
//   marketConfig?: MarketConfig,
//   baseAvbl?: number,
//   orderType?: OrderType,
//   lastPrice?: number
// ) {
//   return yup
//     .object()
//     .shape({
//       value: yup
//         .number()
//         .typeError(t("amount-must-be-number"))
//         .positive(t("amount-must-be-positive"))
//         .min(
//           marketConfig?.quantityMinimum ?? 0,
//           t("amount-min", { min: marketConfig?.quantityMinimum })
//         )
//         .max(
//           baseAvbl ?? 0,
//           t("amount-max", { max: baseAvbl ? baseAvbl : "available balance" })
//         )
//         .required(t("amount-required")),
//       unit: yup.string().required(t("unit-required")),
//     })
//     .test("exceed-avbl", t("amount-exceed-avbl"), function (amount) {
//       let price;
//       if (
//         orderType === OrderType.MARKET ||
//         orderType === OrderType.STOP_MARKET
//       ) {
//         price = lastPrice;
//       } else {
//         price = this.parent.price.value;
//       }

//       if (baseAvbl) {
//         if (amount.unit === base) {
//           if (!(amount.value <= baseAvbl)) {
//             return this.createError({
//               path: `${this.path}.value`,
//               message: t("amount-exceed-avbl"),
//             });
//           }
//         } else {
//           if (!(amount.value <= baseAvbl * price)) {
//             return this.createError({
//               path: `${this.path}.value`,
//               message: t("amount-exceed-avbl"),
//             });
//           }
//         }
//       }
//       return true;
//     });
// }

// function createBuyAmountSchema(
//   t: TFunction<"spot", undefined>,
//   base: string,
//   marketConfig?: MarketConfig,
//   quoteAvbl?: number,
//   orderType?: OrderType,
//   lastPrice?: number
// ) {
//   return yup
//     .object()
//     .shape({
//       value: yup
//         .number()
//         .typeError(t("amount-must-be-number"))
//         .positive(t("amount-must-be-positive"))
//         .min(
//           marketConfig?.quantityMinimum ?? 0,
//           t("amount-min", { min: marketConfig?.quantityMinimum })
//         )
//         .required(t("amount-required")),
//       unit: yup.string().required(t("unit-required")),
//     })
//     .required()
//     .test("exceed-avbl", t("amount-exceed-avbl"), function (amount) {
//       let price;
//       if (
//         orderType === OrderType.MARKET ||
//         orderType === OrderType.STOP_MARKET
//       ) {
//         price = lastPrice;
//       } else {
//         price = this.parent.price.value;
//       }

//       if (quoteAvbl) {
//         if (amount.unit === base) {
//           if (!(amount.value <= quoteAvbl / price)) {
//             return this.createError({
//               path: `${this.path}.value`,
//               message: t("amount-exceed-avbl"),
//             });
//           }
//         } else {
//           if (!(amount.value <= quoteAvbl)) {
//             return this.createError({
//               path: `${this.path}.value`,
//               message: t("amount-exceed-avbl"),
//             });
//           }
//         }
//       }
//       return true;
//     });
// }

// function createSellTotalSchema(
//   t: TFunction<"spot", undefined>,
//   baseAvbl?: number,
//   orderType?: OrderType
// ) {
//   return yup
//     .object()
//     .shape({
//       value: yup
//         .number()
//         .typeError(t("amount-must-be-number"))
//         .when([], {
//           is: () =>
//             orderType === OrderType.MARKET ||
//             orderType === OrderType.STOP_MARKET,
//           then: (schema) => schema.notRequired(),
//           otherwise: (schema) => schema.required(t("amount-required")),
//         }),
//       unit: yup.string().when([], {
//         is: () =>
//           orderType === OrderType.MARKET ||
//           orderType === OrderType.STOP_MARKET,
//         then: (schema) => schema.notRequired(),
//         otherwise: (schema) => schema.required(t("unit-required")),
//       }),
//     })
//     .test("exceed-avbl", t("amount-exceed-avbl"), function (total) {
//       const { price } = this.parent;
//       if (baseAvbl && total.value !== undefined) {
//         if (!(total.value <= baseAvbl * price.value)) {
//           return this.createError({
//             path: `${this.path}.value`,
//             message: t("amount-exceed-avbl"),
//           });
//         }
//       }
//       return true;
//     });
// }

// function createBuyTotalSchema(
//   t: TFunction<"spot", undefined>,
//   quoteAvbl?: number,
//   orderType?: OrderType
// ) {
//   return yup.object().shape({
//     value: yup
//       .number()
//       .typeError(t("amount-must-be-number"))
//       .when([], {
//         is: () =>
//           orderType === OrderType.MARKET ||
//           orderType === OrderType.STOP_MARKET,
//         then: (schema) => schema.notRequired(),
//         otherwise: (schema) =>
//           schema.max(quoteAvbl ?? 0, t("total-exceed-avbl")).required(t("amount-required")),
//       }),
//     unit: yup.string().when([], {
//       is: () =>
//         orderType === OrderType.MARKET ||
//         orderType === OrderType.STOP_MARKET,
//       then: (schema) => schema.notRequired(),
//       otherwise: (schema) => schema.required(t("unit-required")),
//     }),
//   });
// }

// function createStopSchema(
//   t: TFunction<"spot", undefined>,
//   marketConfig?: MarketConfig,
//   orderType?: OrderType
// ) {
//   return yup.object().shape({
//     value: yup
//       .number()
//       .typeError(t("stop-must-be-number"))
//       .positive(t("stop-must-be-positive"))
//       .min(
//         marketConfig?.priceMinimum ?? 0,
//         t("stop-min", { min: marketConfig?.priceMinimum })
//       )
//       .when([], {
//         is: () =>
//           orderType === OrderType.STOP_LIMIT ||
//           orderType === OrderType.STOP_MARKET,
//         then: (schema) => schema.required(t("stop-required")),
//         otherwise: (schema) => schema.notRequired(),
//       }),
//     unit: yup.string().notRequired(),
//   });
// }

// function useSellSideSchema(
//   base: string,
//   marketConfig?: MarketConfig,
//   baseAvbl?: number,
//   orderType?: OrderType,
//   lastPrice?: number
// ) {
//   const { t } = useTranslation("spot");
//   return yup.object().shape({
//     price: createPriceSchema(t, marketConfig, orderType),
//     amount: createSellAmountSchema(
//       t,
//       base,
//       marketConfig,
//       baseAvbl,
//       orderType,
//       lastPrice
//     ),
//     total: createSellTotalSchema(t, baseAvbl, orderType),
//     stop: createStopSchema(t, marketConfig, orderType),
//   });
// }

// function useBuySideSchema(
//   base: string,
//   marketConfig?: MarketConfig,
//   quoteAvbl?: number,
//   orderType?: OrderType,
//   lastPrice?: number
// ) {
//   const { t } = useTranslation("spot");
//   return yup.object().shape({
//     price: createPriceSchema(t, marketConfig, orderType),
//     amount: createBuyAmountSchema(
//       t,
//       base,
//       marketConfig,
//       quoteAvbl,
//       orderType,
//       lastPrice
//     ),
//     total: createBuyTotalSchema(t, quoteAvbl, orderType),
//     stop: createStopSchema(t, marketConfig, orderType),
//   });
// }

// export const useBuySchema = (
//   base: string,
//   marketConfig?: MarketConfig,
//   quoteAvbl?: number,
//   orderType?: OrderType,
//   lastPrice?: number
// ) => {
//   const buySideSchema = useBuySideSchema(
//     base,
//     marketConfig,
//     quoteAvbl,
//     orderType,
//     lastPrice
//   );
//   return yup.object().shape({ BUY: buySideSchema });
// };

// export const useSellSchema = (
//   base: string,
//   marketConfig?: MarketConfig,
//   baseAvbl?: number,
//   orderType?: OrderType,
//   lastPrice?: number
// ) => {
//   const sellSideSchema = useSellSideSchema(
//     base,
//     marketConfig,
//     baseAvbl,
//     orderType,
//     lastPrice
//   );
//   return yup.object().shape({ SELL: sellSideSchema });
// };

// export const useSchema = (base: string, marketConfig?: MarketConfig) => {
//   const buySideSchema = useBuySideSchema(base, marketConfig);
//   const sellSideSchema = useSellSideSchema(base, marketConfig);
//   return yup.object().shape({
//     BUY: buySideSchema,
//     SELL: sellSideSchema,
//   });
// };

// export type BuyFormInterface =
//   ReturnType<typeof useBuySchema> extends yup.ObjectSchema<infer T> ? T : never;
// export type SellFormInterface =
//   ReturnType<typeof useSellSchema> extends yup.ObjectSchema<infer T>
//     ? T
//     : never;
// export type OrderFormInterface =
//   ReturnType<typeof useSchema> extends yup.ObjectSchema<infer T> ? T : never;


interface Params {
  side: OrderSide;
  marketConfig?: MarketConfig;
  quoteAvbl?: number | null;
  baseAvbl?: number | null;
  lastPrice?: number | null;
  isAmountQuote: boolean;
  orderType: OrderType;
}

export function getOrderFormFieldLimits({
  side,
  marketConfig,
  quoteAvbl,
  baseAvbl,
  lastPrice,
  isAmountQuote,
  orderType,
}: Params) {
  // Common minimums
  const priceMin = marketConfig?.priceMinimum ?? 0;
  const quantityMin = marketConfig?.quantityMinimum ?? 0;
  const quantityMax = marketConfig?.quantityMaximum ?? 0;
  const priceMax = marketConfig?.priceMaximum ?? 0;
  let maxPercent = 1;

  // Price
  // const priceLimits = {
  //   minValue: priceMin,
  //   maxValue: undefined,
  // };

  // Stop
  // const stopLimits = {
  //   minValue: priceMin,
  //   maxValue: undefined,
  // };

  // Amount & Total
  const amountLimits = {
    minValue: 0,
    maxValue: undefined as number | undefined,
    maxOrder: undefined as number | undefined,
  };
  const totalLimits = {
    minValue: 0,
    maxValue: undefined as number | undefined,
  };

  if (side === OrderSide.BUY) {
    if (isAmountQuote) {
      const maxQuoteAvbl = quoteAvbl != null ? quoteAvbl : undefined;
      if (maxQuoteAvbl && priceMax) {
        maxPercent = Math.min(1, priceMax / maxQuoteAvbl);
      }
      amountLimits.maxValue = maxQuoteAvbl ? Math.min(maxQuoteAvbl, priceMax) : priceMax;
      totalLimits.maxValue = maxQuoteAvbl ? Math.min(maxQuoteAvbl, priceMax) : priceMax;
      amountLimits.minValue = priceMin;
      amountLimits.maxOrder = priceMax
    } else {
      const maxBaseAvbl = quoteAvbl != null && lastPrice != null && lastPrice !== 0
        ? quoteAvbl / lastPrice
        : undefined;
      if (maxBaseAvbl && quantityMax) {
        maxPercent = Math.min(1, quantityMax / maxBaseAvbl);
      }

      if ((orderType === OrderType.MARKET || orderType === OrderType.STOP_MARKET) && lastPrice && lastPrice !== 0) {
        amountLimits.maxValue = maxBaseAvbl ? Math.min(maxBaseAvbl, priceMax / lastPrice) : priceMax / lastPrice;
        amountLimits.maxOrder = priceMax / lastPrice;
        amountLimits.minValue = priceMin / lastPrice;
      } else {
        amountLimits.maxValue = maxBaseAvbl ? Math.min(maxBaseAvbl, quantityMax) : quantityMax;
        amountLimits.minValue = quantityMin;
        totalLimits.maxValue = quoteAvbl != null ? quoteAvbl : undefined;
        amountLimits.maxOrder = quantityMax;
      }

    }
  } else {
    if (isAmountQuote) {
      const maxQuoteValue = baseAvbl != null && lastPrice != null
        ? baseAvbl * lastPrice
        : undefined;
      if (maxQuoteValue && priceMax) {
        maxPercent = Math.min(1, priceMax / maxQuoteValue);
      }
      const maxAmountValue = baseAvbl != null && lastPrice != null
        ? baseAvbl * lastPrice
        : undefined;

      if (orderType === OrderType.MARKET && lastPrice) {
        amountLimits.maxValue =
          maxAmountValue ? Math.min(maxAmountValue, quantityMax * lastPrice) : quantityMax * lastPrice;
        amountLimits.maxOrder = quantityMax * lastPrice;
        amountLimits.minValue = quantityMin * lastPrice;
      }
      else {
        amountLimits.maxValue = maxAmountValue
      }

      totalLimits.maxValue =
        baseAvbl != null && lastPrice != null
          ? baseAvbl * lastPrice
          : undefined;
    } else {
      const maxBaseAvbl = baseAvbl != null ? baseAvbl : undefined;
      if (maxBaseAvbl && quantityMax) {
        maxPercent = Math.min(1, quantityMax / maxBaseAvbl);
      }
      amountLimits.maxValue =
        amountLimits.maxValue = maxBaseAvbl ? Math.min(maxBaseAvbl, quantityMax) : quantityMax;
      amountLimits.maxOrder = quantityMax;
      amountLimits.minValue = quantityMin;

      totalLimits.maxValue =
        baseAvbl != null && lastPrice != null
          ? baseAvbl * lastPrice
          : undefined;
    }
  }

  return {
    // ...(orderType !== OrderType.MARKET &&
    //   orderType !== OrderType.STOP_MARKET && { priceLimit: priceLimits }),
    amountLimit: amountLimits,
    totalLimit: totalLimits,
    // ...((orderType === OrderType.STOP_LIMIT ||
    //   orderType === OrderType.STOP_MARKET) && { stopLimit: stopLimits }),
    maxPercent,
  };
}