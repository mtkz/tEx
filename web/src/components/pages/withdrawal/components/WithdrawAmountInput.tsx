'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import React from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { Trans, useTranslation } from 'react-i18next'
import { Icon } from '@iconify/react'
import InfoIcon from '@iconify-icons/solar/info-circle-bold'
import AltArrowDown from "@iconify-icons/solar/alt-arrow-down-bold"
import AltArrowUp from "@iconify-icons/solar/alt-arrow-up-bold"
import { CustomHeroInput } from '@/components/elements/CustomHeroInput'
import { useWithdrawStore } from '../hooks/useWithdrawStore'
import { NumericFormat } from 'react-number-format'
import { truncateToPrecision } from '@/utils'

export const WithdrawAmountInput = () => {
    const { control, watch } = useFormContext()
    const { available, minWithdraw, precision } = useWithdrawStore()

    const floatingDigits = 10 ** -precision

    const currencySymbol = watch('currencySymbol')
    const networkSymbol = watch('networkSymbol')

    const { t } = useTranslation('withdraw')

    return (
        <Controller
            name="amount"
            control={control}
            render={({ field, fieldState }) => {

                const handleStep = (delta: number) => {
                    const current = parseFloat(field.value || '0')
                    const next = (current + delta).toFixed(precision)
                    field.onChange(next)
                }

                return (
                    <NumericFormat
                        customInput={CustomHeroInput}
                        value={field.value || ''}
                        thousandSeparator=","
                        decimalScale={precision}
                        allowNegative={false}
                        inputMode="decimal"

                        onValueChange={(values) => {
                            let v = values.value

                            // 🔥 Remove leading zeros but keep single "0" valid
                            if (v && v.length > 1 && v[0] === '0' && v[1] !== '.') {
                                v = v.replace(/^0+/, '')
                            }

                            field.onChange(v)
                        }}

                        label={t('withdrawAmount.label')}
                        labelPlacement="outside"

                        placeholder={
                            networkSymbol
                                ? t('withdrawAmount.placeholder-address', { amount: minWithdraw })
                                : t('withdrawAmount.placeholder-internal')
                        }

                        isInvalid={!!fieldState.error}
                        errorMessage={t(`${fieldState.error?.message}`, { minAmount: minWithdraw })}

                        endContent={
                            <div className="flex gap-4 items-center">
                                {/* Step buttons */}
                                <div className="flex flex-col">
                                    <CustomButton variant="light" size="fitIcon" onClick={() => handleStep(floatingDigits)}>
                                        <Icon icon={AltArrowUp} width={12} className="text-default-600" />
                                    </CustomButton>
                                    <CustomButton variant="light" size="fitIcon" onClick={() => handleStep(-floatingDigits)}>
                                        <Icon icon={AltArrowDown} width={12} className="text-default-600" />
                                    </CustomButton>
                                </div>

                                <span className="text-foreground-400">{currencySymbol}</span>

                                <CustomButton
                                    size="fitIcon"
                                    color="primary"
                                    variant="light"
                                    onPress={() => field.onChange(truncateToPrecision(Number(available), precision))}
                                    aria-label="Withdraw all"
                                >
                                    {t('all')}
                                </CustomButton>
                            </div>
                        }

                        description={
                            <div className="flex items-center gap-1">
                                <Icon icon={InfoIcon} width={12} />
                                <div className="flex gap-0.5">
                                    <Trans
                                        t={t}
                                        i18nKey="withdrawAmount.des"
                                        values={{
                                            text: t('avaliable'),
                                            amount: available,
                                            symbol: currencySymbol
                                        }}
                                        components={{
                                            text: <span className="text" />,
                                            amount: (
                                                <span className="amount rtl:order-3 text-default-foreground font-semibold" />
                                            ),
                                            symbol: (
                                                <span className="symbol rtl:order-2 text-default-foreground font-semibold" />
                                            )
                                        }}
                                    />
                                </div>
                            </div>
                        }
                    />
                )
            }}
        />
    )
}
