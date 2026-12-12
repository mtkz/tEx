'use client'
import { Controller, ControllerRenderProps, useFormContext } from 'react-hook-form'
import { DatePicker, DatePickerProps, CalendarDate as HeroCalendarDateT } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import React, { useState, useEffect } from 'react'
import { CalendarDate, parseDate } from '@internationalized/date'
import { IdentityVerificationSchemaT } from '../schema/identityVerificationSchema'

type BirthdayFieldProps = Omit<DatePickerProps, 'ref'>

export const BirthdayField: React.FC<BirthdayFieldProps> = (props) => {
  const { control, setValue, watch } = useFormContext<IdentityVerificationSchemaT>()
  const { t } = useTranslation('profile')

  // Watch the value of birthday from RHF
  const birthdayValue = watch('birthday')

  // Local state for the date picker
  const [localDate, setLocalDate] = useState<CalendarDate | null>(null)

  // Sync local state with form value
  useEffect(() => {
    setLocalDate(
      !birthdayValue || birthdayValue.length < 8 ? null : parseDate(birthdayValue)
    )
  }, [birthdayValue])

  const handleChange = (date: HeroCalendarDateT | null, field:ControllerRenderProps<IdentityVerificationSchemaT>) => {
    setLocalDate(field.value ? parseDate(field.value) : null) // update local state
    field.onChange(date) // sync with RHF
    const formatHeroDate = () => {
      if (!date) return null
      const y = date.year
      const m = String(date.month).padStart(2, '0')
      const d = String(date.day).padStart(2, '0')
      return `${y}-${m}-${d}`
    }
    setValue('birthday', formatHeroDate() as string)
  }

  return (
    <Controller
      name="birthday"
      control={control}
      render={({ field, fieldState: { error } }) => (
        <DatePicker
          label={t('birthday')}
          showMonthAndYearPickers 
          size="lg"
          variant="bordered"
          radius="sm"
          labelPlacement="outside"
          classNames={{
            base: 'text-start',
            selectorIcon: 'text-default-foreground',
          }}
          //@ts-expect-error: type problem that I couldn't solve it
          value={localDate}
          onChange={(value) => handleChange(value, field)}
          onBlur={field.onBlur}
          isInvalid={!!error}
          errorMessage={t(error?.message as string)}
          {...props}
        />
      )}
    />
  )
}
