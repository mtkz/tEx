import { Tooltip, TooltipProps } from "@heroui/react";
import { memo, ReactNode } from "react";

interface OrderTooltipProps extends TooltipProps {
  children: ReactNode;
  content: ReactNode;
}

function OrderTooltip({ children, content, ...props }: OrderTooltipProps) {
  return (
    <Tooltip
      disableAnimation
      showArrow
      classNames={{
        base: ["before:bg-content4-foreground "],
        content: [
          "py-2 px-4 shadow-xl",
          "text-content4 bg-content4-foreground ",
        ],
      }}
      content={content}
      placement="right"
      {...props}
    >
      {children}
    </Tooltip>
  );
}

export default memo(OrderTooltip);
OrderTooltip.displayName = "OrderTooltip";
