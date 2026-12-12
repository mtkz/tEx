'use client'
import { CustomHeroInput } from '@/components/elements/CustomHeroInput'
import React, { useEffect } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import useAddressValidationMutation from '../hooks/useAddressValidationMutation'
import { WithdrawCheckSchemaType } from '../schema/withdrawCheckSchema'
import { Spinner } from '@heroui/react'

export const AddressInput = () => {
    const { control, watch } = useFormContext<WithdrawCheckSchemaType>()
    const addressInputValue = watch('address')
    const networkSymbol = watch('networkSymbol')

    const { mutate, isPending, data: validationData, isSuccess } = useAddressValidationMutation()

    const { t } = useTranslation('withdraw')

    useEffect(() => {
        if (!addressInputValue || !networkSymbol) return

        const handler = setTimeout(() => {
            mutate({
                address: addressInputValue,
                network: networkSymbol
            })
        }, 500)

        return () => clearTimeout(handler)

    }, [addressInputValue, networkSymbol])

    return (
        <Controller
            name="address"
            control={control}
            render={({ field, fieldState }) => (
                <CustomHeroInput
                    label={t('address.label')}
                    max={1000}
                    inputMode="text"
                    placeholder={t('address.placeholder')}
                    labelPlacement="outside"
                    isInvalid={!!fieldState.error || (!validationData?.valid && isSuccess)}
                    errorMessage={!validationData?.valid ? t('error.addressValidate') : t(`${fieldState.error?.message}`)}
                    value={field.value || ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    name={field.name}
                    endContent={
                        isPending
                        ?
                        <Spinner/>
                        :
                        undefined
                    }
                />
            )}
        />
    )
}
