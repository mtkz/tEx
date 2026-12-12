'use client'

import React from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { CustomHeroInput, CustomHeroInputProps } from '@/components/elements/CustomHeroInput'

type AddBankInputProps = Omit<CustomHeroInputProps, 'ref'>

export const AddBankInput: React.FC<AddBankInputProps> = (props) => {
  const { control } = useFormContext()
  const { t } = useTranslation('user')

  // Format Sheba/IBAN dynamically as user types
  const formatIban = (digits: string) => {
    const groups = [2, 4, 4, 4, 4, 4, 2]
    let result = ''
    let i = 0

    for (const len of groups) {
      if (i >= digits.length) break
      result += digits.slice(i, i + len) + ' '
      i += len
    }

    return result.trim()
  }

  // Format value based on type
  const formatValue = (value: string) => {
    const digits = value.replace(/\D/g, '')
    const thirdChar = digits.charAt(2)

    if (thirdChar === '0') {
      // Sheba/IBAN
      return formatIban(digits.slice(0, 24))
    } else {
      // Card number
      return digits
        .slice(0, 16)
        .replace(/(\d{4})(?=\d)/g, '$1 ')
        .trim()
    }
  }

  // Determine max length dynamically (including spaces)
  const getMaxLength = (value: string) => {
    const digits = value?.replace(/\D/g, '')
    const thirdChar = digits?.charAt(2)
    return thirdChar === '0' ? 31 : 19 // IBAN: 24 digits + 6 spaces ≈ 31, Card: 16 + 3 spaces = 19
  }

  return (
    <Controller
      name='cardNumber'
      control={control}
      render={({ field, fieldState: { error } }) => {
        const formattedValue = formatValue(field.value || '')
        const maxLength = getMaxLength(field.value || '')

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
          const rawDigits = e.target.value.replace(/\D/g, '')
          const formatted = formatValue(rawDigits)
          field.onChange(formatted)
        }

        return (
          <CustomHeroInput
            dir={formattedValue && 'ltr'}
            inputMode='numeric'
            autoComplete='cc-number'
            label={t('addBankInput.label')}
            placeholder={t('addBankInput.placeholder')}
            maxLength={maxLength}
            name={field.name}
            onBlur={field.onBlur}
            onChange={handleChange}
            value={formattedValue}
            isInvalid={!!error}
            errorMessage={t(error?.message as string)}
            variant='bordered'
            {...props}
            classNames={{
              description: 'text-start',
              errorMessage: 'text-start',
              ...props.classNames,
            }}
          />
        )
      }}
    />
  )
}
