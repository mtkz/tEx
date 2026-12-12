import {
  OrderSide,
  OrderType,
  useMarketConfigQuery,
  useOrderMutation,
} from "@/queries";
import { useCallback, useState } from "react";
import { usePriceStore } from "../../priceStore";
import OrderForm, { FormValues } from "./OrderForm";
import OrderFormWrapper from "./OrderFormWrapper";
import { getBaseAndQuoteFromPair, truncateToPrecision } from "@/utils";
interface Props {
  market: string;
}

const Market = ({ market }: Props) => {
  market = market.toUpperCase()
  const { initialPrice } = usePriceStore();
  const { mutate, isPending } = useOrderMutation(market);
  const { quote, base } = getBaseAndQuoteFromPair(market);
  const { data: marketConfig } = useMarketConfigQuery({ market });
  const [side, setSide] = useState<OrderSide>();

  const handleBuy = useCallback(
    (values: FormValues, onSuccess?: () => void) => {
      setSide(OrderSide.BUY);
      if (initialPrice)
        mutate(
          {
            market,
            side: OrderSide.BUY,
            type: OrderType.MARKET,
            hasTpsl: false,
            quoteLimit: values[OrderSide.BUY].amount
              ? values[OrderSide.BUY].amountUnit === quote
                ? values[OrderSide.BUY].amount.toString()
                : truncateToPrecision(
                  +values[OrderSide.BUY].amount * initialPrice,
                  marketConfig?.quantityPrecision ?? 4
                )
              : "",
          },
          { onSuccess }
        );
    },
    [marketConfig]
  );

  const handleSell = useCallback(
    (values: FormValues, onSuccess?: () => void) => {
      setSide(OrderSide.SELL);
      if (!initialPrice) {
        return;
      }
      mutate(
        {
          market,
          side: OrderSide.SELL,
          type: OrderType.MARKET,
          hasTpsl: false,
          quantity: values[OrderSide.SELL].amount
            ? values[OrderSide.SELL].amountUnit === base
              ? values[OrderSide.SELL].amount.toString()
              : truncateToPrecision(
                +values[OrderSide.SELL].amount / initialPrice,
                marketConfig?.quantityPrecision ?? 4
              )
            : "",
        },
        { onSuccess }
      );
    },
    [marketConfig]
  );

  return (
    <OrderFormWrapper
      buyForm={
        <OrderForm
          side={OrderSide.BUY}
          onClick={handleBuy}
          market={market}
          orderType={OrderType.MARKET}
          isLoading={isPending && side === OrderSide.BUY}
        />
      }
      sellForm={
        <OrderForm
          side={OrderSide.SELL}
          onClick={handleSell}
          market={market}
          orderType={OrderType.MARKET}
          isLoading={isPending && side === OrderSide.SELL}
        />
      }
    />
  );
};

export default Market;
