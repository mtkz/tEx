'use client';
import { CustomCheckbox } from '@/components/elements/CustomCheckbox';
import Link from 'next/link';
import React from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

export const PrivacyCheckbox = () => {
  const { control } = useFormContext();

  const { t } = useTranslation('auth')

  const {
    field: { value, onChange, ref },
    fieldState: { error },
  } = useController({
    name: 'privacy',
    control,
    defaultValue: false,
  });

  return (
    <div className="flex flex-col gap-1">
      <CustomCheckbox
        color='primary'
        ref={ref}
        isSelected={value}
        onValueChange={onChange}
        className="items-start"
        classNames={{
          label: 'text-content4'
        }}
      >
        <Trans
          t={t}
          i18nKey="privacyCheckbox"
          values={{
            brand: 'AnyTrade',
            tos: t('tos'),
            privacy: t('privacy')
          }}
          components={{
            tosLink: <Link href="/terms" className="text-default-foreground underline" />,
            privacyLink: <Link href="/privacy" className="text-default-foreground underline" />
          }}
        />
      </CustomCheckbox>
      {error && (
        <span className="text-xs text-danger">{t(error.message?.toString() as string)}</span>
      )}
    </div>
  );
};