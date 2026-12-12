'use client'
import { Textarea } from '@heroui/react';
import { Controller, useFormContext } from 'react-hook-form';
import { UserFormSchemaType } from './userFormSchema';
import { useTranslation } from 'react-i18next';

export const BioField = () => {
  const { control } = useFormContext<UserFormSchemaType>();

  const {t} = useTranslation('profile')

  return (
    <Controller
      name="bio"
      control={control}
      render={({ field, fieldState }) => (
        <Textarea
          disableAutosize
          size="lg"
          variant="bordered"
          label={t('bio')}
          radius="sm"
          max={1000}
          endContent={<span className='text-foreground-400'>1000/{field.value ? field.value.length : 0}</span>}
          classNames={{
            base: 'text-start',
            input: "resize-y"
          }}
          placeholder={t('bioPlaceholder')}
          maxLength={1000}
          labelPlacement="outside"
          isInvalid={!!fieldState.error}
          errorMessage={fieldState.error?.message}
          value={field.value || ""}
          onChange={field.onChange}
          onBlur={field.onBlur}
          name={field.name} // keeps accessibility & proper form binding
        />
      )}
    />
  );
};