import { OrderSide } from "@/queries";
import React, { ReactNode, useState } from "react";
import OrderSideTab from "./OrderSideTab";

interface Props {
  buyForm: ReactNode;
  sellForm: ReactNode;
}
const OrderFormWrapper = ({ buyForm, sellForm }: Props) => {
  const [orderSide, setOrderSide] = useState<OrderSide>(OrderSide.BUY);
  return (
    <div className="flex flex-col gap-y-3 w-full">
      <OrderSideTab setOrderSide={setOrderSide} orderSide={orderSide} />

      <div className="hidden lg:grid grid-cols-2 gap-x-6">
        {buyForm}

        {sellForm}
      </div>

      <div className="grid lg:hidden grid-cols-1 ">
        {orderSide===OrderSide.BUY && buyForm}

        {orderSide===OrderSide.SELL && sellForm}
      </div>
    </div>
  );
};

export default OrderFormWrapper;
