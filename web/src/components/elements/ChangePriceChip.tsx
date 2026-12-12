import { Chip, ChipProps } from '@heroui/react'
import React from 'react'

type ChipPropsT = Partial<ChipProps>

type PricePropsT = {
    close?: string //Close price in market
    open?: string // Open price in market
    preCalculatedChange?: string | number // change calculated in parent component
}

interface ChangePriceChipProps {
    chipProps?: ChipPropsT
    priceProps: PricePropsT
}

export const ChangePriceChip: React.FC<ChangePriceChipProps> = ({ chipProps, priceProps }) => {

    const {classNames: chipClassNames, ...restChipProps} = chipProps ?? {}

    const { close, open, preCalculatedChange } = priceProps

    const change = Number(preCalculatedChange) || (((Number(close) - Number(open)) / Number(open)) * 100)

    return (
        <Chip
            radius='sm'
            color={
                change < 0 ? 'danger' : change > 0 ? 'success' : 'default'
            }
            classNames={chipClassNames}
            {...restChipProps}
        >
            <div className="flex direction-ltr rtl:flex-row-reverse">
                {change.toFixed(2)}%
            </div>
        </Chip>
    )
}
