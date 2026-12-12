'use client'

import React from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { NumericFormat } from 'react-number-format'
import { Trans, useTranslation } from 'react-i18next'
import { Icon } from '@iconify/react'
import InfoIcon from '@iconify-icons/solar/info-circle-bold'
import AltArrowDown from "@iconify-icons/solar/alt-arrow-down-bold"
import AltArrowUp from "@iconify-icons/solar/alt-arrow-up-bold"
import { CustomButton } from '@/components/elements/CustomButton'
import { CustomHeroInput } from '@/components/elements/CustomHeroInput'
import { useFiatWithdrawStore } from '../hooks/useWithdrawStore'
import { truncateToPrecision } from '@/utils'

export const FiatWithdrawAmountInput = () => {
  const { control } = useFormContext()
  const { available, minWithdraw, currencySymbol, precision } = useFiatWithdrawStore()
  const { t } = useTranslation('withdraw')

 const floatingDigits = 10 ** -precision

  return (
    <Controller
      name="amount"
      control={control}
      render={({ field, fieldState }) => {
        const handleStep = (delta: number) => {
          const current = parseFloat(field.value || '0')
          field.onChange((current + delta).toFixed(precision))
        }

        return (
          <NumericFormat
            customInput={CustomHeroInput}
            value={field.value || ''}
            thousandSeparator=","
            decimalScale={precision}
            allowNegative={false}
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
              minWithdraw
                ? t('withdrawAmount.placeholder-address', { amount: minWithdraw })
                : t('withdrawAmount.placeholder-internal')
            }
            isInvalid={!!fieldState.error}
            errorMessage={t(`${fieldState.error?.message}`, { minAmount: minWithdraw })}
            endContent={
              <div className="flex gap-4 items-center">
                <div className="flex flex-col">
                  <CustomButton variant="light" size="fitIcon" onClick={() => handleStep(floatingDigits)}>
                    <Icon icon={AltArrowUp} width={12} className="text-default-600" />
                  </CustomButton>
                  <CustomButton variant="light" size="fitIcon" onClick={() => handleStep(-floatingDigits)}>
                    <Icon icon={AltArrowDown} width={12} className="text-default-600" />
                  </CustomButton>
                </div>
                <span className="text-foreground-400">{t(`common:${currencySymbol}`)}</span>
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
                      symbol: t(`common:${currencySymbol}`)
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