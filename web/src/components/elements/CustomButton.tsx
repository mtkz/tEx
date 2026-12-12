"use client";
import { Button, extendVariants } from "@heroui/react";

export const CustomButton = extendVariants(Button, {
  variants: {
    variant: {
      bordered: "border-divider"
    },
    color: {
      default: "", // no extra styles, but now it's tracked
      secondary: "!bg-default-foreground dark:text-background light:text-background"
    },
    size: {
      'fitIcon': "!min-w-fit !min-h-fit w-fit h-fit p-0"
    }
  },
  defaultVariants: {
    size: "lg",
    radius: "sm",
    variant: "solid",
    color: "default", // now explicitly set
  },
  compoundVariants: [
    {
      variant: "solid",
      color: "default",
      className: "bg-content1",
    },
    {
      variant: "bordered",
      color: "danger",
      className: "border-danger"
    }
  ]
});

// Extract the type of props for CustomButton
export type CustomButtonProps = React.ComponentProps<typeof CustomButton>;
