'use client'
import { CustomHeroInput } from '@/components/elements/CustomHeroInput'
import React from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

export const MemoInput = () => {
    const { control } = useFormContext()

    const { t } = useTranslation('withdraw')

    return (
        <Controller
            name="memo"
            control={control}
            render={({ field, fieldState }) => (
                <CustomHeroInput
                    label={t('deposit:memoAddress')}
                    max={1000}
                    inputMode="text"
                    placeholder={t('address.placeholder')}
                    labelPlacement="outside"
                    isInvalid={!!fieldState.error}
                    errorMessage={t(`${fieldState.error?.message}`)}
                    value={field.value || ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    name={field.name}
                />
            )}
        />
    )
}