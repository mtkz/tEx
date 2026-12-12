import {
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/react";
import classNames from "classnames";
import { memo } from "react";
import { Icon } from "@iconify/react";
import AltArrowDown from "@iconify-icons/solar/alt-arrow-down-outline";

interface Props {
  selectedKeys: (number | string)[];
  items: { key: number | string; title: string }[];
  onChange: (keys: (number | string)[]) => void;
}

const CustomDropdown = ({ selectedKeys, items, onChange }: Props) => {
  return (
    <Dropdown className="bg-default border-default">
      <DropdownTrigger>
        <Button
          className="w-full   text-foreground dark:bg-default-300 bg-default-100 flex justify-between"
          variant="light"
          size="sm"
          endContent={
            <Icon icon={AltArrowDown} width={12} className="!text-foreground" />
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
        aria-label="price grouping"
        selectedKeys={selectedKeys}
        selectionMode="single"
        variant="flat"
        onSelectionChange={(key) =>
          onChange([...key] as unknown as (number | string)[])
        }
        className="rounded-medium bg-default"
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

export default memo(CustomDropdown);
