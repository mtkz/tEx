"use client";

import classNames from "classnames";
import { ReactNode, useState } from "react";
import TabsDropdown from "./TabsDropdown";

export interface Tab {
  key: string | number;
  title: string | ReactNode;
  href?: string;
  content?: ReactNode;
}

export interface DropDownTab {
  options: Tab[];
}

interface Props {
  items: (Tab | DropDownTab)[];
  variant?: "solid" | "underlined" | "bordered" | "light";
  onChange?: (key: Tab["key"]) => void;
  selectedKey?: Tab["key"] | null;
  asLink?: boolean;
}

const CustomTabsWithDropdown = ({ items, onChange, selectedKey }: Props) => {
  const [_selectedKey, setSelectedKey] = useState<Tab["key"] | null>(
    (selectedKey || (items[0] as Tab).key) ?? null
  );

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex border-b border-default-300 w-full items-center ">
        {items.map((item, index) => {
          if ("options" in item) {
            const isSelected = !!item.options.find(
              (item) => item.key.toString() === _selectedKey?.toString()
            );
            return (
              <div
                key={index}
                className={classNames("border-b-2", {
                  "border-b-primary": isSelected,
                  "border-b-transparent": !isSelected,
                })}
              >
                <TabsDropdown
                  items={item.options.map((opt) => ({
                    key: opt.key,
                    title: typeof opt.title === "string" ? opt.title : "",
                  }))}
                  selectedKeys={[_selectedKey || ""]}
                  onChange={(keys) => {
                    setSelectedKey(keys[0]);
                    onChange?.(keys[0]);
                  }}
                  isSelected={isSelected}
                />
              </div>
            );
          }
          return (
            <span
              key={index}
              className={classNames(
                "h-full px-3 border-b-2 text-base transition-all !font-semibold",
                {
                  "border-b-primary text-primary": _selectedKey === item.key,
                  "border-b-transparent cursor-pointer text-default-500":
                    _selectedKey !== item.key,
                }
              )}
              onClick={() => {
                setSelectedKey(item.key);
                onChange?.(item.key);
              }}
            >
              {item.title}
            </span>
          );
        })}
      </div>
      <div className="flex-1 mt-4">
        {items.map((item) => {
          if ("options" in item) {
            return item.options.find(
              (op) => op.key.toString() === _selectedKey?.toString()
            )?.content;
          } else {
            if (item.key === _selectedKey) {
              return item.content;
            }
          }
        })}
      </div>
    </div>
  );
};

export default CustomTabsWithDropdown;
