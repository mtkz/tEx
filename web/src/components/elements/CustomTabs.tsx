"use client";

import { cn } from "@/lib/utils";
import { Tab, Tabs, TabsProps } from "@heroui/react";
import { useParams, usePathname } from "next/navigation";
import { ReactNode, useMemo } from "react";

export interface Tab {
  key: string | number;
  title: string | ReactNode;
  href?: string;
  content?: ReactNode;
}

interface Props extends Omit<TabsProps, "onChange" | "selectedKey"> {
  items: Tab[];
  variant?: "solid" | "underlined" | "bordered" | "light";
  onChange?: (key: Tab["key"]) => void;
  selectedKey?: Tab["key"] | null;
  asLink?: boolean;
}
const CustomTabs = ({
  items,
  variant = "underlined",
  onChange,
  selectedKey,
  asLink = false,
  ...props
}: Props) => {

  const {classNames: classNames, ...restProps} = props

  const pathname = usePathname();

  const { locale } = useParams()

  const cleanPathname = useMemo(() => {
    if (!locale) return pathname
    const regex = new RegExp(`^/${locale}(?=/|$)`)
    return pathname.replace(regex, "") || "/"
  }, [pathname, locale])

  return (
    <Tabs
      items={items}
      onSelectionChange={(key: Tab["key"]) => onChange?.(key)}
      variant={variant}
      selectedKey={asLink ? cleanPathname : selectedKey}
      classNames={{
        tabList: cn("relative rounded-none p-0", classNames?.tabList),
        tab: cn("text-primary py-0 !font-semibold capitalize", classNames?.tab),
        tabWrapper: cn("w-full", classNames?.tabWrapper),
        base: cn("border-b border-divider w-full", classNames?.base),
        cursor: cn(classNames?.cursor),
        panel: cn(classNames?.panel),
        tabContent: cn(classNames?.tabContent)
      }}
      color="primary"
      {...restProps}
    >
      {items.map((item) => (
        <Tab
          key={item.key}
          title={item.title}
          className="h-full"
          href={item.href}
        >
          {item.content}
        </Tab>
      ))}
    </Tabs>
  );
};

export default CustomTabs;
