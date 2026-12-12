'use client'
import { Input, InputProps } from "@heroui/react";
import Magnifer from "@iconify-icons/solar/magnifer-outline";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";

interface CustomSearchProps extends InputProps {
  onSearch: (e: React.ChangeEvent<HTMLInputElement>) => void;
  searchValue: string;
}

export default function CustomSearch({
  onSearch,
  searchValue,
  ...props
}: CustomSearchProps) {

  
  const {t} = useTranslation('common')

  return (
    <Input
      isClearable
      classNames={{
        clearButton: "text-primary",
        label: "text-black/50 dark:text-white/90",
        input: [
          "bg-transparent",
          "text-black/90 dark:text-white/90",
          "placeholder:text-default-700/50 dark:placeholder:text-white/60",
        ],
        innerWrapper: "bg-transparent",
        inputWrapper: [
          "bg-default-200/50",
          "dark:bg-default-100",
          "backdrop-blur-xl",
          "backdrop-saturate-200",
          "hover:bg-default-200/70",
          "dark:hover:bg-default/70",
          "group-data-[focus=true]:bg-default-200/50",
          "dark:group-data-[focus=true]:bg-default/60",
          "!cursor-text",
        ],
      }}
      placeholder={t('search', {item: '...'})}
      radius="sm"
      color="primary"
      variant="bordered"
      onChange={onSearch}
      value={searchValue}
      onClear={() =>
        onSearch({
          target: { value: "" },
        } as React.ChangeEvent<HTMLInputElement>)
      }
      startContent={
        <Icon
          icon={Magnifer}
          className="text-default-700/50 dark:placeholder:text-white/60 pointer-events-none flex-shrink-0"
        />
      }
      {...props}
    />
  );
}
