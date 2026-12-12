import { useMarketConfigQuery } from "@/queries";
import { formatWithCommas, truncateToPrecision } from "@/utils";
import classNames from "classnames";
import { usePriceStore } from "../../priceStore";
import { Side } from "./AsksBidsButton";
import { OrderBookRowT } from "./useOrderBookMsg";
import { memo } from "react";

interface Props {
  row: OrderBookRowT;
  side: Side;
  market: string;
  pricePrecision: number;
  isInBox: boolean;
}

const OrderBookRow = ({
  row,
  side,
  market,
  pricePrecision,
  isInBox,
}: Props) => {
  const { data: marketConfig } = useMarketConfigQuery({ market });
  const { setSyncedPrice } = usePriceStore();

  function renderValue(value: number, index: number) {
    const config = marketConfig;
    const precision =
      index === 1
        ? config?.quantityPrecision
        : (pricePrecision ?? config?.pricePrecision);

    return truncateToPrecision(value, precision ?? 0);
  }

  return (
    <div
      className={classNames(
        "grid grid-cols-3 relative gap-2  border-dashed hover:border-default-500 cursor-pointer h-5",
        {
          "hover:border-t-1": side === Side.sell,

          "hover:border-b-1": side === Side.buy,
          "dark:bg-default-300 bg-default-100": isInBox,
        }
      )}
      onClick={() => setSyncedPrice(row[0])}
    >
      <div
        className={classNames("absolute top-0 right-0 h-full opacity-20", {
          "bg-danger": side === Side.sell,
          "bg-success": side === Side.buy,
        })}
        style={{ width: `${row[3] * 100}%` }}
      />
      {row.slice(0, 3).map((cell, index) => (
        <span
          key={index}
          className={classNames("text-xs text-right w-fit", {
            "text-danger": index === 0 && side === Side.sell,
            "text-success": index === 0 && side === Side.buy,
            "text-default-foreground justify-self-end text-right": index !== 0,
          })}
        >
          {formatWithCommas(renderValue(+cell, index))}
        </span>
      ))}
    </div>
  );
};

export default memo(OrderBookRow);
