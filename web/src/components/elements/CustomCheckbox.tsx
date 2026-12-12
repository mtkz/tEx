import { extendVariants, Checkbox } from "@heroui/react";

export const CustomCheckbox = extendVariants(Checkbox, {
  variants: {
    color: {
      primary: {
        wrapper: "before:border-divider"
      },
    },
  },
  defaultVariants: {
    color: "default",
  },
});
