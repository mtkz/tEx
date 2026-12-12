'use client'
import { Select, SelectItem } from '@heroui/react';
import { Controller, useFormContext } from 'react-hook-form';
import { UserFormSchemaType } from './userFormSchema';
import { useTranslation } from 'react-i18next';

export const GenderField = () => {
  const { control } = useFormContext<UserFormSchemaType>();

  const {t} = useTranslation('profile')

  return (
    <Controller
      name="gender"
      control={control}
      render={({ field, fieldState }) => (
        <Select
          size="lg"
          variant="bordered"
          label={t('gender')}
          radius="sm"
          labelPlacement="outside"
          placeholder={t('genderPlaceholder')}
          selectedKeys={field.value ? [field.value] : []}
          onSelectionChange={(keys) => field.onChange(Array.from(keys)[0] as string)}
          isInvalid={!!fieldState.error}
          errorMessage={fieldState.error?.message}
        >
          <SelectItem key="male">{t('male')}</SelectItem>
          <SelectItem key="female">{t('female')}</SelectItem>
        </Select>
      )}
    />
  );
};