import {
  OrderSide,
  OrderType,
  useMarketConfigQuery,
  useOrderMutation,
} from "@/queries";
import { truncateToPrecision } from "@/utils";
import { useCallback, useState } from "react";
import { usePriceStore } from "../../priceStore";
import OrderForm, { FormValues } from "./OrderForm";
import OrderFormWrapper from "./OrderFormWrapper";

interface Props {
  market: string;
}

const StopMarket = ({ market }: Props) => {
  market = market.toUpperCase()
  const { initialPrice } = usePriceStore();
  const { mutate, isPending } = useOrderMutation(market);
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
            type: OrderType.STOP_MARKET,
            hasTpsl: false,
            quoteLimit: values[OrderSide.BUY].amount
              ? truncateToPrecision(
                values[OrderSide.BUY].amount * initialPrice,
                marketConfig?.quantityPrecision ?? 4
              )
              : "",
            stop: values[OrderSide.BUY].stop?.toString(),
          },
          { onSuccess }
        );
    },
    [marketConfig]
  );

  const handleSell = useCallback(
    (values: FormValues, onSuccess?: () => void) => {
      setSide(OrderSide.SELL);
      mutate(
        {
          market,
          side: OrderSide.SELL,
          type: OrderType.STOP_MARKET,
          hasTpsl: false,
          quantity: values[OrderSide.SELL].amount
            ? truncateToPrecision(
              values[OrderSide.SELL].amount,
              marketConfig?.quantityPrecision ?? 4
            )
            : "",
          stop: values[OrderSide.SELL].stop?.toString(),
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
          orderType={OrderType.STOP_MARKET}
          isLoading={isPending && side === OrderSide.BUY}
        />
      }
      sellForm={
        <OrderForm
          side={OrderSide.SELL}
          onClick={handleSell}
          market={market}
          orderType={OrderType.STOP_MARKET}
          isLoading={isPending && side === OrderSide.SELL}
        />
      }
    />
  );
};

export default StopMarket;
