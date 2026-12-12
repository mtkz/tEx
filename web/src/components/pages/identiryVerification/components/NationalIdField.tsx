'use client'
import { CustomHeroInput, CustomHeroInputProps } from '@/components/elements/CustomHeroInput'
import React from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

type NationalIdFieldProps = Omit<CustomHeroInputProps, 'ref'>

export const NationalIdField: React.FC<NationalIdFieldProps> = (props) => {
  const { control } = useFormContext()

  const { t } = useTranslation('user')

  return (
    <Controller
      name='nationalId'
      control={control}
      render={({ field, fieldState: { error } }) => (
        <CustomHeroInput
          label={t('nationalIDNo')}
          placeholder={t('nationalIdPlaceholder')}
          labelSize='lg'
          name={field.name}
          onBlur={field.onBlur}
          onChange={field.onChange}
          value={field.value}
          isInvalid={!!error}
          errorMessage={t(error?.message as string)}
          description={t('nationalIdMatchPhone')}
          variant='bordered'
          {...props}
          classNames={{
            description: 'text-start',
            errorMessage: 'text-start',
            ...props.classNames
          }}
        />
      )}
    />
  )
}
