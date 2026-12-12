import { Tooltip } from "@heroui/react";
import React, { ReactNode } from "react";

const OrderPriceTooltip = ({
  children,
  content,
  isOpen,
}: {
  children: ReactNode;
  content: ReactNode;
  isOpen?: boolean;
}) => {
  return (
    <Tooltip
      isOpen={isOpen}
      showArrow
      classNames={{
        base: ["before:bg-content4-foreground "],
        content: [
          "py-2 px-4 shadow-xl",
          "text-content4 bg-content4-foreground direction-ltr",
        ],
      }}
      content={content}
      placement="top"
    >
      {children}
    </Tooltip>
  );
};

export default OrderPriceTooltip;
