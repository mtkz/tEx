'use client'
import { CustomHeroInput } from '@/components/elements/CustomHeroInput'
import React from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { useDebouncedConversion } from '../hooks/useDebouncedConversion'
import { useTranslation } from 'react-i18next'
import { cn } from '@heroui/react'

interface ConvertAmountInputProps {
    minAmount: number | string | undefined,
    maxAmount: number | string | undefined,
    precision: number | string | undefined,
    fieldName: 'receivedAmount' | 'consumeAmount'
}

export const ConvertAmountInput = ({ maxAmount, minAmount, fieldName, precision }: ConvertAmountInputProps) => {
    const { control } = useFormContext()

    const {t, i18n:{dir, language}} = useTranslation()

    useDebouncedConversion({
        fieldName
    })

    return (
        <Controller
            name={fieldName}
            control={control}
            render={({ field, fieldState }) => {
                const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                    let value = e.target.value

                    // If precision is set, trim extra decimal digits
                    if (precision !== undefined && precision !== null) {
                        const regex = new RegExp(`^(\\d+)(\\.(\\d{0,${precision}}))?`)
                        const match = value.match(regex)
                        if (match) {
                            value = match[0]
                        }
                    }

                    field.onChange(value)
                }

                return (
                    <CustomHeroInput
                        max={maxAmount}
                        inputMode="decimal"
                        type='text'
                        title={t('clickToSwap')}
                        classNames={{
                            input: cn(fieldName === 'receivedAmount' && 'cursor-pointer')
                        }}
                        isReadOnly={field.name === 'receivedAmount'}
                        placeholder={dir(language) === 'ltr' ? `${minAmount} - ${maxAmount}` : `${maxAmount} - ${minAmount}`}
                        isInvalid={!!fieldState.error}
                        errorMessage={fieldState.error?.message}
                        value={field.value || ""}
                        onChange={handleChange}
                        onBlur={field.onBlur}
                        name={field.name}
                        variant='convert'
                        autoFocus={fieldName === 'consumeAmount'}
                    />
                )
            }}
        />
    )
}