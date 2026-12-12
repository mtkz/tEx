import {
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import classNames from "classnames";
import React from "react";
import AltArrowDown from "@iconify-icons/solar/alt-arrow-down-bold";

interface Props {
  selectedKeys: (number | string)[];
  items: { key: number | string; title: string }[];
  name: string;
  onChange: (keys: (number | string)[], name: string) => void;
}
const CustomInputDropdown = ({
  selectedKeys,
  items,
  name,
  onChange,
}: Props) => {
  return (
    <Dropdown
      classNames={{
        base: "!max-w-36 !min-w-20",
        content: "!max-w-36 !min-w-20",
        backdrop: "!max-w-36 !min-w-20",
      }}
    >
      <DropdownTrigger>
        <Button
          className="p-0 text-foreground flex min-w-11 gap-0.5 w-fit"
          variant="light"
          size="sm"
          endContent={
            <Icon icon={AltArrowDown} width={12} className="!text-foreground flex-shrink-0" />
          }
        >
          {
            items.find(
              (item) => item.key.toString() === selectedKeys[0].toString()
            )?.title
          }
        </Button>
      </DropdownTrigger>
      <DropdownMenu
        disallowEmptySelection
        aria-label="input unit"
        selectedKeys={selectedKeys}
        selectionMode="single"
        variant="flat"
        onSelectionChange={(key) =>
          onChange([...key] as unknown as (number | string)[], name)
        }
        className="rounded-medium bg-default "
      >
        {items.map((item) => {
          const isSelected = selectedKeys
            .map((item) => item.toString())
            .includes(item.key.toString());
          return (
            <DropdownItem
              key={item.key}
              className={classNames(
                { "!bg-primary/20 text-primary": isSelected },
                { "bg-transparent": !isSelected },
                "px-4 py-1.5"
              )}
              selectedIcon={() => {
                if (isSelected)
                  return (
                    <div className="w-4 h-2 -rotate-45 border-b border-l border-primary" />
                  );
              }}
            >
              {item.title}
            </DropdownItem>
          );
        })}
      </DropdownMenu>
    </Dropdown>
  );
};

export default CustomInputDropdown;
