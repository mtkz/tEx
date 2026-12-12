'use client'
import { Divider } from '@heroui/react';
import Image from 'next/image';
import { iranFlag } from 'public/assets/icons';
import { useFormContext, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { InputClearBtn } from './InputClearBtn';
import { CustomHeroInput, CustomHeroInputProps } from '@/components/elements/CustomHeroInput';

type MobileInputProps = Omit<CustomHeroInputProps, 'ref'>

export const MobileInput: React.FC<MobileInputProps> = (props) => {
  const { t } = useTranslation('auth');
  const {
    control,
    setValue,
    clearErrors,
    watch,
    formState: { errors }
  } = useFormContext();

  const mobileValue = watch('mobile')

  const handleClear = () => {
    setValue('mobile', '', {
      shouldValidate: false,
      shouldDirty: false,
      shouldTouch: false,
    })
    clearErrors('mobile')
  }

  return (
    <div>
      <Controller
        name="mobile"
        control={control}
        rules={{
          required: t('mobileRequired'),
          pattern: {
            value: /^[1-9][0-9]{9}$/,
            message: t('mobileInvalid')
          }
        }}
        render={({ field }) => (
          <CustomHeroInput
            {...field}
            onChange={(e) => {
              let value = e.target.value;

              // Remove non-digits
              value = value.replace(/\D/g, '');

              // Remove leading 0
              if (value.startsWith('0')) {
                value = value.slice(1);
              }

              // Limit to 10 digits
              value = value.slice(0, 10);

              field.onChange(value);
            }}
            value={field.value || ''}
            label={t('mobileNumber')}
            type="tel"
            maxLength={10}
            placeholder={t('MobilePlaceholder')}
            labelPlacement="outside"
            labelSize='lg'
            variant="bordered"
            radius="sm"
            size="lg"
            isInvalid={!!errors.mobile}
            startContent={
              <>
                <div className="flex justify-center gap-1" title="IR-Iran">
                  <Image src={iranFlag} alt="iran flag" width={18} height={18} />
                  <span>+98</span>
                </div>
                <Divider orientation="vertical" className="ltr:ml-3 ltr:mr-1 rtl:ml-1 rtl:mr-3 h-1/2" />
              </>
            }
            endContent={
              <InputClearBtn handleClear={handleClear} inputValue={mobileValue} label='mobile' />
            }
            errorMessage={t(`${errors.mobile?.message || ''}`)}
            {...props}
            classNames={{
              input: 'rtl:text-end rtl:pr-1',
              description: 'text-start',
              ...props.classNames
            }}
          />
        )}
      />
    </div>
  );
};