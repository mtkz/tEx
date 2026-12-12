"use client";
import { extendVariants, Input } from "@heroui/react";

export const CustomHeroInput = extendVariants(Input, {
  variants: {
    variant: {
      faded: {
        inputWrapper: "bg-transparent",
        input: "placeholder:text-content4"
      },
      convert: {
        inputWrapper: "bg-transparent",
        input: "placeholder:text-content4 !text-2xl-medium text-end appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-inner-spin-button]:m-0"
      }
    },
    color: {
      default: {
        inputWrapper: "bg-transparent",
      },
    },
    labelSize: {
      sm: {
        label: "text-xs",
      },
      md: {
        label: "text-sm",
      },
      lg: {
        label: "text-base",
      },
    }
  },
  defaultVariants: {
    size: "lg",
    radius: "sm",
    variant: "faded",
    color: "default",
    labelSize: 'md',
    labelPlacement: 'outside',
  },
  compoundVariants: [
    {
      variant: "faded",
      color: "default",
      class: {
        //@ts-expect-error: this says that inputWrapper is not in class
        base: ["[&[data-invalid=true]_[data-slot=input-wrapper]]:ring-2 [&[data-invalid=true]_[data-slot=input-wrapper]]:ring-danger"],
        inputWrapper: ["bg-content1", "border-none", "group-data-[focus=true]:bg-content1", "group-data-[focus=true]:ring-2 group-data-[focus=true]:ring-default-foreground", "data-[hover=true]:bg-content1/70"],
      },
    },
  ],
});

// Extract the type of props for CustomHeroInput
export type CustomHeroInputProps = React.ComponentProps<typeof CustomHeroInput>;