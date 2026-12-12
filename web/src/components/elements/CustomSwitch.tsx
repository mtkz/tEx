'use client'
import { cn } from "@/lib/utils";
import { extendVariants, Switch } from "@heroui/react";

export const CustomSwitch = extendVariants(Switch, {
    variants: {
        color: {
            primary: {
                wrapper: cn("bg-default-500")
            },
        },
    },
    defaultVariants: { // <- modify/add default variants
        color: "primary",
    },
    // compoundVariants: [
    //     {
    //         color: "default",
    //         class: cn("bg-[#84cc16]/80 opacity-100"),
    //     },
    // ],
});