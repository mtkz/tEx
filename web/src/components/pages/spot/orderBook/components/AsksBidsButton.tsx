"use client";

import React, { memo } from "react";
import classNames from "classnames";
import { Button } from "@heroui/react";

export enum Side {
  "both",
  "buy",
  "sell",
}

interface Props {
  type: Side;
  isSelected?: boolean;
  onClick: (type: Side) => void;
}

const AsksBidsButton = ({ type, isSelected, onClick }: Props) => {
  const rows = Array(4).fill(null);
  const fixedPart = () => {
    return (
      <div className="grid grid-rows-4 gap-[2px] h-full row-span-2">
        {rows.map((_, index) => (
          <div key={index} className="bg-content4-foreground" />
        ))}
      </div>
    );
  };

  return (
    <Button
      isIconOnly
      onPress={() => onClick(type)}
      className={classNames(
        "relative grid grid-cols-2 !gap-[2px] group py-1.5 px-[7px] dark:bg-default-300 bg-default-100 ",
        { "brightness-100 opacity-100": isSelected },
        { " brightness-90 opacity-40": !isSelected }
      )}
      role="button"
      size="sm"
    >
      {(type === Side.buy || type === Side.sell) && (
        <div
          className={classNames(" w-full h-full row-span-2", {
            "bg-success order-1": type === Side.buy,
            "bg-danger order-0": type === Side.sell,
          })}
        />
      )}
      {fixedPart()}
      {type === Side.both && (
        <div className="grid grid-rows-2 gap-[2px] h-full row-span-2">
          <div className={classNames(" w-full h-full bg-danger")} />
          <div className={classNames(" w-full h-full bg-success")} />
        </div>
      )}
    </Button>
  );
};

export default memo(AsksBidsButton);
