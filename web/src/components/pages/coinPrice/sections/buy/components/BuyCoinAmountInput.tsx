'use client'
import { CustomHeroInput } from '@/components/elements/CustomHeroInput'
import React, { useEffect, useState } from 'react'
import { cn } from '@heroui/react'
import { useDebouncedConversion } from '../hooks/useDebouncedConversion'
import { useBuyCoinPriceStore } from '../store/useBuyCoinPriceStore'

interface ConvertAmountInputProps {
    minAmount?: number | string
    maxAmount?: number | string
    precision?: number | string
    fieldName: 'Buy' | 'Spend'
}

export const BuyCoinAmountInput = ({
    maxAmount,
    minAmount,
    precision,
    fieldName,
}: ConvertAmountInputProps) => {

    const {setBuyCoinAmount, convertRate:{receivedAmount}} = useBuyCoinPriceStore()

    // The component now manages its own value internally
    const [value, setValue] = useState<string>("")

    useDebouncedConversion({
        fieldName,
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let v = e.target.value

        // Apply decimal precision trimming
        if (precision !== undefined && precision !== null) {
            const regex = new RegExp(`^(\\d+)(\\.(\\d{0,${precision}}))?`)
            const match = v.match(regex)
            if (match) v = match[0]
        }

        setValue(v)
    }

    useEffect(() => {
        console.log('setBuyCoinAmount', value)
        if(fieldName === 'Buy') setBuyCoinAmount(value)
    }, [value])

    return (
        <CustomHeroInput
            max={maxAmount}
            inputMode="decimal"
            type="text"
            classNames={{
                input: cn(fieldName === 'Spend' && 'cursor-auto'),
                inputWrapper: 'rtl:pl-0 ltr:pr-0'
            }}
            isReadOnly={fieldName === 'Spend'}
            placeholder={`${minAmount} - ${maxAmount}`}
            value={fieldName === 'Spend' ? receivedAmount : value}
            onChange={handleChange}
            name={fieldName}
            variant="convert"
        />
    )
}