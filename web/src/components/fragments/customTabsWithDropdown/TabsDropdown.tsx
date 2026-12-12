import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/react";
import AltArrowDown from "@iconify-icons/solar/alt-arrow-down-bold";
import { Icon } from "@iconify/react";
import classNames from "classnames";
import { memo } from "react";

interface Props {
  selectedKeys: (number | string)[];
  items: { key: number | string; title: string }[];
  onChange: (keys: (number | string)[]) => void;
  isSelected: boolean;
}

const TabsDropdown = ({ selectedKeys, items, onChange, isSelected }: Props) => {
  return (
    <Dropdown className="dark:bg-default border-default">
      <DropdownTrigger>
        <div
          role="button"
          className={classNames(
            "px-3 w-full items-center  dark:bg-default flex justify-between text-base gap-1 text-nowrap !font-semibold",
            { "text-primary": isSelected, "text-default-500": !isSelected }
          )}
        >
          {items.find(
            (item) => item.key.toString() === selectedKeys[0].toString()
          )?.title ?? items[0].title}

          <Icon icon={AltArrowDown} width={12} />
        </div>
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
        className="rounded-medium dark:bg-default"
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
                "px-4 py-1.5 text-nowrap"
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

export default memo(TabsDropdown);
