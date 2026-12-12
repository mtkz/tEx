'use client'
import React from 'react'
import { Icon } from '@iconify/react';
import SortVerticalBold from '@iconify-icons/solar/sort-vertical-bold';
import SortVerticalBoldDuotone from '@iconify-icons/solar/sort-vertical-bold-duotone';
import classNames from 'classnames';

interface SortIconProps {
    sortDirection: "none" | "asc" | "desc"
}

const SortIcon = ({ sortDirection }: SortIconProps) => {

    const iconClass =
        sortDirection === "none"
            ? "opacity-30 rotate-0"
            : sortDirection === "desc"
                ? "first:[&_path]:text-primary"
                : "rotate-180 first:[&_path]:text-primary";
    return (
        <>
            {
                sortDirection === 'none'
                    ?
                    <Icon icon={SortVerticalBold} className={classNames('text-sm', iconClass)} />
                    :
                    <Icon icon={SortVerticalBoldDuotone} className={classNames('text-sm', iconClass)} />
            }
        </>
    )
}

export default SortIcon