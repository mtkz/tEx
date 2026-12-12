'use client'
import PasteButton from "@/components/elements/PasteButton";
import { anonymizeContactInfo } from "@/utils";
import { InputOtp } from "@heroui/react";
import React from "react";
import { useFormContext, useController } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface SecretCodeOTPProps {
  name: string,
  verificationWith?: {
    method: string,
    value: string
  }
}

export const SecretCodeOTP: React.FC<SecretCodeOTPProps> = ({ name, verificationWith }) => {

  const { t } = useTranslation('auth')

  const { control } = useFormContext();
  const {
    field: { onChange, value, name: fieldName },
    fieldState: { error },
  } = useController({
    name,
    control,
    defaultValue: "",
  });

  const handleChange = (val: string) => {
    const numeric = val.replace(/\D/g, "").slice(0, 6);
    onChange(numeric);
  };

  return (
    <div className="w-full flex flex-col gap-2">
      {
        verificationWith?.method && verificationWith?.method !== '2FA'
        &&
        <div className="flex gap-1">
          <span className="capitalize rtl:order-2">{t(verificationWith.method.toLowerCase())}</span>
          <span className="rtl:order-3 direction-ltr">{anonymizeContactInfo(verificationWith.method === 'mobile' ? `+98 ${verificationWith.value}` : verificationWith.value)}</span>
          <span className="rtl:order-1">{t('veriCode')}</span>
        </div>
      }
      <InputOtp
        name={fieldName}
        tabIndex={-1}
        type="number"
        length={6}
        value={value}
        onValueChange={handleChange}
        variant="bordered"
        color="default"
        size="lg"
        fullWidth
        className="w-full direction-ltr"
        isInvalid={!!error?.message}
        classNames={{
          base: '[&[data-invalid=true]_[data-slot=segment-wrapper]>*]:border-danger',
          segmentWrapper: "justify-between w-full",
          segment: "bg-transparent border-divider !outline-none",
        }}
        errorMessage={(validationResult) => {
          if (error) {
            return t(`${error?.message}`);
          } else if (validationResult.isInvalid) {
            return t('secretOTPCodeErrors.length'); // This replaces the default message cleanly
          }
        }}
      />
      <div className="text-end">
        <PasteButton onPaste={onChange} variant="faded" />
      </div>
    </div>
  );
};