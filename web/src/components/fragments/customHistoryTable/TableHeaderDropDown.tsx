'use client'
import React from "react";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button } from "@heroui/react";
import { Icon } from '@iconify/react';
import AltArrowDown from '@iconify-icons/solar/alt-arrow-down-bold';
import { useAppendToSearchParams } from "@/hooks";
import { useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";

interface TableHeaderDropDownProps {
    buttonLabel: string,
    itemsList: string[],
    defaultValue: string,
    paramKey: string
}

export default function TableHeaderDropDown({ buttonLabel, defaultValue, itemsList, paramKey }: TableHeaderDropDownProps) {
    const searchParams = useSearchParams()
    const paramValue = searchParams.get(paramKey)
    const [selectedKeys, setSelectedKeys] = React.useState<string[]>(paramValue ? [paramValue] : [defaultValue]);
    useAppendToSearchParams([{ key: paramKey, value: selectedKeys[0] && selectedKeys[0] === 'ALL' ? '' : selectedKeys[0] }])

    const { t } = useTranslation('enums');

    return (
        <Dropdown>
            <DropdownTrigger>
                <Button className="w-fit h-fit p-0 min-w-0 text-inherit font-bold hover:text-default-foreground" variant="light" size="sm" endContent={<Icon icon={AltArrowDown} width={12}/>}>
                    {buttonLabel}
                </Button>
            </DropdownTrigger>
            <DropdownMenu
                disallowEmptySelection
                aria-label={buttonLabel}
                selectedKeys={selectedKeys}
                selectionMode="single"
                variant="flat"
                onSelectionChange={(key) => setSelectedKeys([[...key].toString()])}
            >
                {
                    itemsList.map((item) => (
                        <DropdownItem key={item.replaceAll(" ", "-")}>
                            {`${t(item.toLowerCase())}`}
                        </DropdownItem>
                    ))
                }
            </DropdownMenu>
        </Dropdown>
    );
}