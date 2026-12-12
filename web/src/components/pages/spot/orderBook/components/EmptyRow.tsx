import { Side } from "./AsksBidsButton";
import classNames from "classnames";
import React from "react";

interface Props {
  side: Side;
}
const EmptyRow = ({ side }: Props) => {
  return (
    <div
      className={classNames(
        "grid grid-cols-3 relative gap-2  border-dashed hover:border-default-500 h-5 text-sm !font-semibold"
      )}
    >
      <span
        className={classNames({
          "text-danger": side === Side.sell,
          "text-success": side === Side.buy,
        })}
      >
        --
      </span>
      <span className="text-default-foreground justify-self-end text-center inline-block px-8">
        --
      </span>
      <span className="text-default-foreground justify-self-end text-right inline-block">
        --
      </span>
    </div>
  );
};

export default EmptyRow;
