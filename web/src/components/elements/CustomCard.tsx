"use client";
import { Card, extendVariants } from "@heroui/react";
import React from "react";

export const CustomCard = extendVariants(Card, {
  defaultVariants: {
    radius: "sm",
    shadow: "none"
  },
});

export type CustomCardProps = React.ComponentProps<typeof CustomCard>