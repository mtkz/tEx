'use client'
import { CustomHeroInput } from '@/components/elements/CustomHeroInput'
import React from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

export const RemarkInput = () => {
    const { control } = useFormContext()

    const { t } = useTranslation('withdraw')

    return (
        <Controller
            name="remark"
            control={control}
            render={({ field, fieldState }) => (
                <CustomHeroInput
                    label={t('remarkInput.label')}
                    maxLength={500}
                    inputMode="text"
                    placeholder={t('remarkInput.placeholder')}
                    labelPlacement="outside"
                    isInvalid={!!fieldState.error}
                    errorMessage={fieldState.error?.message}
                    value={field.value || ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    name={field.name}
                />
            )}
        />
    )
}
