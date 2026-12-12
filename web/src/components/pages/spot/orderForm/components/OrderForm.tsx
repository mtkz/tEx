import {
  CustomInputDropdown,
  CustomInputUnit,
  CustomSlider,
  KeyValuePair,
} from "@/components/elements";
import { OrderSide, OrderType, useMarketConfigQuery } from "@/queries";
import { getBaseAndQuoteFromPair, truncateToPrecision } from "@/utils";
import { Button } from "@heroui/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { useTranslation } from "react-i18next";

import { OrderFormInput } from "@/components/fragments";
import { useAuthStore } from "@/components/pages/auth/authStore";
import { ROUTES } from "@/utils/routes";
import Link from "next/link";
import { usePriceStore } from "../../priceStore";
import OrderConfirmation from "./OrderConfirmation";
import OrderPriceTooltip from "./OrderPriceTooltip";
import OrderPriceTooltipContent from "./OrderPriceTooltipContent";
import { getOrderFormFieldLimits } from "./schema";
import showBalance from "./showBalance";
import { useBalances } from "./useBalances";
import { useOrderFormValidation } from "./useValidation";
import { Addfund } from "@/components/fragments/AddFund";

interface Props {
  side: OrderSide;
  onClick: (values: FormValues, onSuccess?: () => void) => void;
  market: string;
  orderType?: OrderType;
  isLoading: boolean;
}

export type FormValues = Record<
  OrderSide,
  {
    percent: number;
    stop: number | undefined;
    price: number | undefined;
    amount: number | undefined;
    total: number | undefined;
    amountUnit: string;
  }
>;

const OrderForm = ({
  side,
  onClick,
  market,
  orderType = OrderType.LIMIT,
  isLoading,
}: Props) => {
  const { t } = useTranslation("spot");
  const { base, quote } = getBaseAndQuoteFromPair(market);
  const initPrice = useRef<number>(0);
  const [, startTransition] = useTransition();

  const { initialPrice, syncedPrice } = usePriceStore();

  const { isLoggedIn } = useAuthStore();
  const [showTooltip, setShowTooltip] = useState<boolean>(false);

  const { data: marketConfig } = useMarketConfigQuery({ market });

  const pricePrecision = marketConfig?.pricePrecision;
  const quantityPrecision = marketConfig?.quantityPrecision;
  const makerFeePercentage = marketConfig?.makerFeePercentage || 0;

  const unitOptions = useMemo(() => {
    if (!base || !quote) return { price: [], amount: [], stop: [] };
    return {
      price:
        orderType === OrderType.MARKET || orderType === OrderType.STOP_MARKET
          ? [{ title: t("market-price"), key: "" }]
          : [{ title: quote, key: quote }],
      amount:
        orderType === OrderType.MARKET
          ? side === OrderSide.BUY
            ? [
              { title: quote, key: quote },
              { title: base, key: base },
            ]
            : [
              { title: base, key: base },
              { title: quote, key: quote },
            ]
          : [{ title: base, key: base }],
      stop: [{ title: quote, key: quote }],
    };
  }, [base, quote, orderType, side]);
  const defaultValues = {
    percent: 0,
    stop: undefined,
    price: undefined,
    amount: undefined,
    total: undefined,
    amountUnit: unitOptions.amount[0]?.key ?? "",
  };

  const [formValues, setFormValues] = useState<FormValues>({
    [OrderSide.BUY]: defaultValues,
    [OrderSide.SELL]: defaultValues,
  });
  const [activeField, setActiveField] = useState<string | null>(null);

  const price =
    orderType === OrderType.MARKET || orderType === OrderType.STOP_MARKET
      ? (initialPrice ?? 0)
      : formValues[side]?.price;

  const balance = useBalances(market, price, marketConfig);
  const { avbl, max } = showBalance({ balance, side }) || {};

  const estFeeValue = useMemo(() => {

    let estFee: number = 0

    const formLimitAmount =
      side === "BUY" ? formValues.BUY.amount : formValues?.SELL.total;
    const marketQuoteLimit = formValues[OrderSide.BUY].amount
      ? formValues[OrderSide.BUY].amountUnit === quote
        ? formValues[OrderSide.BUY].amount?.toString()
        : truncateToPrecision(
          +formValues[OrderSide.BUY] * (initialPrice ?? 0),
          marketConfig?.quantityPrecision ?? 4
        )
      : "";
    const stopMarketQuoteLimit = formValues[OrderSide.BUY].amount
      ? truncateToPrecision(
        formValues[OrderSide.BUY].amount * (initialPrice ?? 0),
        marketConfig?.quantityPrecision ?? 4
      )
      : "";

    const stopMarketQuantity = formValues[OrderSide.SELL].amount
      ? truncateToPrecision(
        formValues[OrderSide.SELL].amount,
        marketConfig?.quantityPrecision ?? 4
      )
      : "";

    const lastPrice = price;
    switch (orderType) {
      case OrderType.LIMIT:
        estFee = (Number(formLimitAmount) * makerFeePercentage) / 100;
        break;
      case OrderType.STOP_LIMIT:
        estFee = (Number(formLimitAmount) * makerFeePercentage) / 100;
        break;
      case OrderType.MARKET: // buy = divide , sell = multiply // marketQuoteLimit = total // marketQuantity = amount
        if (side === "BUY" && formValues.BUY.amountUnit === base) {
          estFee = (Number(formValues.BUY.amount) * makerFeePercentage) / 100;
        } else if (side === "BUY" && formValues.BUY.amountUnit === quote) {
          estFee = ((Number(marketQuoteLimit) / Number(lastPrice)) * makerFeePercentage) / 100;
        }
        if (side === "SELL" && formValues.SELL.amountUnit === base) {
          estFee = (Number(formValues.SELL.amount) * Number(lastPrice) * makerFeePercentage) / 100;
        } else if (side === "SELL" && formValues.SELL.amountUnit === quote) {
          estFee = (Number(formValues.SELL.amount) * makerFeePercentage) / 100;
        }
        break
      case OrderType.STOP_MARKET:
        if (side === "BUY") {
          estFee = (Number(stopMarketQuoteLimit) / Number(lastPrice) * makerFeePercentage) / 100;
        } else {
          estFee = (Number(stopMarketQuantity) * Number(lastPrice) * makerFeePercentage) / 100;
        }
        break;
    }

    return (
      isNaN(Number(estFee))
        ? "0"
        : Number(estFee).toLocaleString("en-US", {
          maximumFractionDigits: 8,
        })
    )
  }, [
    makerFeePercentage,
    formValues,
    orderType,
    initialPrice,
    base,
    quote,
    side,
    price,
  ]);

  const limits = useMemo(
    () =>
      getOrderFormFieldLimits({
        side,
        marketConfig,
        baseAvbl: balance?.avblBase ? +balance?.avblBase : undefined,
        quoteAvbl: balance?.avblQuote ? +balance?.avblQuote : undefined,
        lastPrice: price,
        isAmountQuote: formValues[side].amountUnit === quote,
        orderType,
      }),
    [side, marketConfig, balance, price, formValues]
  );
  const { amountLimit, totalLimit } = limits;
  const { errors, validate } = useOrderFormValidation(
    formValues[side],
    limits,
    market,
    orderType
  );

  const handleReset = useCallback(() => {
    setFormValues({
      [OrderSide.BUY]: { ...defaultValues, price: initialPrice ?? undefined },
      [OrderSide.SELL]: { ...defaultValues, price: initialPrice ?? undefined },
    });
  }, [initialPrice]);

  const handleChange = useCallback(
    (val: number | string, name: string) => {
      startTransition(() => {
        setFormValues((prev) => {
          const current = prev[side];
          let next = { ...current, [name]: val };

          const price =
            orderType === OrderType.MARKET ||
              orderType === OrderType.STOP_MARKET
              ? (initialPrice ?? 0)
              : +((name === "price" ? val : current.price) || 0);

          const amount = name === "amount" ? +val : current.amount || undefined;
          const total = name === "total" ? +val : current.total || undefined;
          const percent = +(name === "percent" ? val : current.percent) || 0;

          const maxBuy = balance?.maxBuy || 0;
          const avblBase = balance?.avblBase || 0;
          const avblQuote = balance?.avblQuote || 0;
          const maxSell = balance?.maxSell || 0;

          // --- prevent infinite loops with activeField ---
          if (name === "percent") {
            if (side === OrderSide.BUY && avblQuote) {
              const total = +avblQuote * percent;
              const amount =
                current.amountUnit === base && price ? total / price : total;
              next = { ...next, amount, total };
            }
            if (side === OrderSide.SELL && avblBase) {
              let amount, total;
              if (current.amountUnit === base && price) {
                amount = +avblBase * percent;
                total = amount * price;
              } else {
                amount = +maxSell * percent;
                total = amount;
              }
              next = { ...next, amount, total };
            }
          }

          if (name === "amount" && activeField !== "total") {
            if (side === OrderSide.BUY) {
              if (amount === undefined) {
                next = { ...next, percent: 0, total: undefined };
              } else {
                const percent =
                  current.amountUnit === base && maxBuy
                    ? +amount / +maxBuy
                    : +amount / +avblQuote;
                let total;
                if (prev[side].amountUnit === base) {
                  total = +amount * price;
                } else {
                  total = amount;
                }
                next = { ...next, percent, total };
              }
            }
            if (side === OrderSide.SELL && avblBase) {
              if (amount === undefined) {
                next = { ...next, percent: 0, total: undefined };
              } else {
                const percent =
                  current.amountUnit === quote && maxSell
                    ? +amount / +maxSell
                    : +amount / +avblBase;
                let total;
                if (prev[side].amountUnit === base) {
                  total = +amount * price;
                } else {
                  total = amount;
                }
                next = { ...next, percent, total };
              }
            }
          }

          if (name === "total" && activeField !== "amount") {
            if (side === OrderSide.BUY && maxBuy && price) {
              if (total === undefined) {
                next = { ...next, amount: undefined, percent: 0 };
              } else {
                const amount = +total / price;
                const percent = amount / +maxBuy;
                next = { ...next, amount, percent };
              }
            }
            if (side === OrderSide.SELL && avblBase && price) {
              if (total === undefined) {
                next = { ...next, amount: undefined, percent: 0 };
              } else {
                const amount = +total / price;
                const percent = amount / +avblBase;
                next = { ...next, amount, percent };
              }
            }
          }

          if (name === "price") {
            if (amount !== undefined)
              next = { ...next, total: +amount * +val, price: +val };
          }

          if (name === "amountUnit") {
            next = { ...next, amount: undefined, amountUnit: val.toString() };
          }

          return {
            ...prev,
            [side]: next,
          };
        });
      });
    },
    [side, balance, orderType, initialPrice, activeField]
  );

  // console.log(priceLimit, amountLimit, totalLimit, stopLimit);

  // Initialize price on price click
  useEffect(() => {
    if (
      syncedPrice &&
      (orderType === OrderType.LIMIT || orderType === OrderType.STOP_LIMIT)
    ) {
      handleChange(syncedPrice, "price");
    }
  }, [syncedPrice, orderType]);

  // Initialize price for LIMIT order once
  useEffect(() => {
    if (
      initialPrice &&
      (orderType === OrderType.LIMIT || orderType === OrderType.STOP_LIMIT) &&
      initPrice.current !== initialPrice
    ) {
      initPrice.current = initialPrice;

      handleChange(initialPrice, "price");
    }
  }, [initialPrice, orderType]);

  return (
    <div className="flex flex-col justify-between gap-3">
      {(orderType === OrderType.STOP_LIMIT ||
        orderType === OrderType.STOP_MARKET) && (
          <OrderFormInput
            label={t("stop")}
            name={`stop`}
            precision={pricePrecision}
            onChange={handleChange}
            midContent={
              <CustomInputUnit>{unitOptions.stop[0].title}</CustomInputUnit>
            }
            value={formValues[side].stop}
            // {...stopLimit}
            errorMessage={errors.stop}
          />
        )}

      <OrderPriceTooltip
        content={
          <OrderPriceTooltipContent price={price} marketPrice={initialPrice} />
        }
        isOpen={showTooltip}
      >
        <div>
          <OrderFormInput
            label={orderType === OrderType.STOP_LIMIT ? t("limit") : t("price")}
            name={`price`}
            precision={pricePrecision}
            onChange={handleChange}
            readOnly={
              orderType === OrderType.MARKET ||
              orderType === OrderType.STOP_MARKET
            }
            onBlur={() => setShowTooltip(false)}
            onFocus={() => {
              setShowTooltip(true);
            }}
            value={formValues[side].price}
            midContent={
              <CustomInputUnit
                readOnly={
                  orderType === OrderType.MARKET ||
                  orderType === OrderType.STOP_MARKET
                }
              >
                {unitOptions.price[0].title}
              </CustomInputUnit>
            }
            // {...priceLimit}
            errorMessage={errors.price}
          />
        </div>
      </OrderPriceTooltip>

      <OrderFormInput
        setActiveField={setActiveField}
        label={
          orderType === OrderType.MARKET &&
            formValues[side].amountUnit === quote
            ? t("total")
            : t("amount")
        }
        name={`amount`}
        endContent={
          <>
            {orderType === OrderType.MARKET && (
              <CustomInputDropdown
                items={unitOptions.amount}
                name={`amountUnit`}
                onChange={(keys, name) => {
                  handleChange(keys[0], name);
                }}
                selectedKeys={[formValues[side].amountUnit]}
              />
            )}
          </>
        }
        midContent={
          <>
            {orderType !== OrderType.MARKET && (
              <CustomInputUnit>{base}</CustomInputUnit>
            )}
          </>
        }
        value={formValues[side].amount}
        precision={
          formValues[side].amountUnit === base
            ? quantityPrecision
            : pricePrecision
        }
        onChange={handleChange}
        {...amountLimit}
        errorMessage={errors.amount}
      />

      <CustomSlider
        onChange={(val) => {
          handleChange(val as number, `percent`);
        }}
        value={formValues[side].percent}
        name={`percent`}
        showTooltip
        formatOptions={{ style: "percent" }}
      />

      {(orderType === OrderType.LIMIT ||
        orderType === OrderType.STOP_LIMIT) && (
        <OrderFormInput
          setActiveField={setActiveField}
          label={t("total")}
          name={`total`}
          midContent={<CustomInputUnit>{quote}</CustomInputUnit>}
          onChange={handleChange}
          precision={pricePrecision}
          value={formValues[side].total}
          {...totalLimit}
        />
      )}

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-1">
          <KeyValuePair
            label={t("avbl")}
            value={avbl}
            unit={side === OrderSide.BUY ? quote : base}
          />
          <Addfund symbol={side === OrderSide.BUY ? quote : base} />
        </div>
        <KeyValuePair
          label={side === OrderSide.BUY ? t("max-buy") : t("max-sell")}
          value={max}
          unit={side === OrderSide.BUY ? base : quote}
        />
        <KeyValuePair
          label={t("estFee")}
          value={estFeeValue}
          unit={side === OrderSide.BUY ? base : quote}
        />
      </div>

      {isLoggedIn && (
        <OrderConfirmation
          side={side}
          market={market}
          validate={validate}
          formValues={formValues}
          orderType={orderType}
          estFee={estFeeValue}
          onSubmit={onClick}
          isLoading={isLoading}
          onReset={handleReset}
        />
      )}

      {!isLoggedIn && (
        <Link href={ROUTES.login}>
          <Button
            fullWidth
            color={side === OrderSide.BUY ? "success" : "danger"}
            radius="sm"
          >
            {t("auth:login")}
          </Button>
        </Link>
      )}
    </div>
  );
};

export default OrderForm;
