'use client'
import { useFormContext, Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { InputClearBtn } from './InputClearBtn'
import { CustomHeroInput, CustomHeroInputProps } from '@/components/elements/CustomHeroInput'

type EmailInputProps = Omit<CustomHeroInputProps, 'ref'>;

export const EmailInput: React.FC<EmailInputProps> = (props) => {

  const { t } = useTranslation('auth')

  const {
    control,
    setValue,
    clearErrors,
    watch,
    formState: { errors },
  } = useFormContext()

  const emailValue = watch('email')

  const handleClear = () => {
    setValue('email', '', {
      shouldValidate: false,
      shouldDirty: false,
      shouldTouch: false,
    })
    clearErrors('email')
  }

  return (
    <Controller
      name="email"
      control={control}
      render={({ field }) => (
        <CustomHeroInput
          {...field}
          label={t('email')}
          type="email"
          placeholder={t('emailPlaceholder')}
          labelPlacement="outside"
          variant="bordered"
          radius="sm"
          size="lg"
          labelSize='lg'
          isInvalid={!!errors.email}
          errorMessage={
            errors.email?.message ? t(errors.email.message.toString()) : ''
          }
          endContent={
            <InputClearBtn handleClear={handleClear} inputValue={emailValue} label='email' />
          }
          {...props}
        />
      )
      }
    />
  )
}