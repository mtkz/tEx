import {
  OrderSide,
  OrderType,
  useMarketConfigQuery,
  useOrderMutation,
} from "@/queries";
import { useCallback, useState } from "react";
import OrderForm, { FormValues } from "./OrderForm";
import OrderFormWrapper from "./OrderFormWrapper";
import { truncateToPrecision } from "@/utils";

interface Props {
  market: string;
}

const StopLimit = ({ market }: Props) => {
  market = market.toUpperCase()
  const { mutate, isPending } = useOrderMutation(market);
  const { data: marketConfig } = useMarketConfigQuery({ market });
  const [side, setSide] = useState<OrderSide>();

  const handleBuy = useCallback(
    (values: FormValues, onSuccess?: () => void) => {
      setSide(OrderSide.BUY);
      mutate(
        {
          market,
          side: OrderSide.BUY,
          price: values[OrderSide.BUY].price?.toString() ?? "",
          quantity: values[OrderSide.BUY].amount
            ? truncateToPrecision(
              +values[OrderSide.BUY].amount,
              marketConfig?.quantityPrecision ?? 4
            )
            : "",
          type: OrderType.STOP_LIMIT,
          stop: values[OrderSide.BUY].stop?.toString() ?? "",
          hasTpsl: false,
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
          price: values[OrderSide.SELL].price?.toString(),
          quantity: values[OrderSide.SELL].amount
            ? truncateToPrecision(
              +values[OrderSide.SELL].amount,
              marketConfig?.quantityPrecision ?? 4
            )
            : "",
          type: OrderType.STOP_LIMIT,
          stop: values[OrderSide.SELL].stop?.toString(),
          hasTpsl: false,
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
          orderType={OrderType.STOP_LIMIT}
          isLoading={isPending && side === OrderSide.BUY}
        />
      }
      sellForm={
        <OrderForm
          side={OrderSide.SELL}
          onClick={handleSell}
          market={market}
          orderType={OrderType.STOP_LIMIT}
          isLoading={isPending && side === OrderSide.SELL}
        />
      }
    />
  );
};

export default StopLimit;
