import { OrderSide } from "@/queries";
import { Button } from "@heroui/react";
import classNames from "classnames";
import React, { Dispatch, SetStateAction } from "react";

interface Props {
  setOrderSide: Dispatch<SetStateAction<OrderSide>>;
  orderSide: OrderSide;
}
const OrderSideTab = ({ orderSide, setOrderSide }: Props) => {
  return (
    <div className="flex lg:hidden dark:bg-default-300  bg-default  w-full rounded-md ">
      <Button
        size="sm"
        color={orderSide === OrderSide.BUY ? "success" : "default"}
        fullWidth
        className={classNames(
          "   [clip-path:polygon(0_0,calc(100%)_0,100%_0%,calc(100%-20px)_100%,0_100%)] rounded-md -mr-2 ",
          { "dark:bg-default-300": orderSide === OrderSide.SELL }
        )}
        onPress={() => {
          setOrderSide(OrderSide.BUY);
        }}
      >
        Buy
      </Button>

      <Button
        size="sm"
        color={orderSide === OrderSide.SELL ? "danger" : "default"}
        fullWidth
        className={classNames(
          "  [clip-path:polygon(20px_0,100%_0,100%_100%,10px_100%,0_100%)] rounded-md -ml-2 ",
          { "dark:bg-default-300": orderSide === OrderSide.BUY }
        )}
        onPress={() => {
          setOrderSide(OrderSide.SELL);
        }}
      >
        Sell
      </Button>
    </div>
  );
};

export default OrderSideTab;
