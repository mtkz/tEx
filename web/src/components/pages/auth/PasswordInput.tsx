'use client'
import { Input } from '@heroui/react'
import { Icon } from '@iconify/react'
import OpenEye from '@iconify-icons/solar/eye-outline'
import CloseEye from '@iconify-icons/solar/eye-closed-outline'
import CloseCircle from '@iconify-icons/solar/close-circle-bold'
import CheckCircle from '@iconify-icons/solar/check-circle-bold'
import { useState } from 'react'
import { useFormContext, useController, useFormState } from 'react-hook-form'
import { cn } from '@/lib/utils'
import { passwordRules } from '@/utils'
import { useTranslation } from 'react-i18next'
import { InputClearBtn } from './InputClearBtn'

interface PasswordInputProps {
  variant?: 'main' | 'confirm' | 'none'
  name?: string
  label?: string
}

export const PasswordInput = ({
  variant = 'main',
  name,
  label,
}: PasswordInputProps) => {
  const fieldName = name || (variant === 'confirm' ? 'confirmPassword' : 'password')
  const fieldLabel = label || (variant === 'confirm' ? 'confirmPassword' : 'password')

  const { t } = useTranslation('auth')

  const [isVisible, setIsVisible] = useState(false)
  const { control, trigger, clearErrors, setValue } = useFormContext()
  const { isSubmitted, errors } = useFormState({ control })

  const {
    field: { value, onChange, ...field },
  } = useController({
    name: fieldName,
    control,
    defaultValue: '',
  })

  const toggleVisibilityHandler = () => setIsVisible(!isVisible)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value
    onChange(next)
    if (variant === 'main') {
      trigger(fieldName) // force revalidation for live rule checking
    }
  }

  const evaluatedRules =
    variant === 'main'
      ? passwordRules.map(rule => ({
        ...rule,
        valid: rule.validate(value || ''),
      }))
      : []

  const rulesToShow =
    variant === 'main'
      ? isSubmitted
        ? evaluatedRules.filter(rule => !rule.valid)
        : evaluatedRules
      : []


  const handleClear = () => {
    setValue(fieldName, '', {
      shouldValidate: false,
      shouldDirty: false,
      shouldTouch: false,
    })
    clearErrors(fieldName)
  }

  return (
    <div>
      <Input
        {...field}
        value={value}
        label={t(fieldLabel)}
        isInvalid={errors[fieldName] ? true : false}
        type={isVisible ? 'text' : 'password'}
        placeholder={t('passwordPlaceholder', { fieldLabel: t(fieldLabel) })}
        labelPlacement="outside"
        variant="bordered"
        radius="sm"
        size="lg"
        onChange={handleChange}
        // className="[&_[data-focus='true']_[data-slot='helper-wrapper']]:bg-white"
        classNames={{
          helperWrapper: "[data-focus='true']:bg-white",
        }}
        endContent={
          <div className='flex items-center gap-4'>
            <InputClearBtn handleClear={handleClear} inputValue={value} label='password' />
            <button
              aria-label="toggle password visibility"
              type="button"
              onClick={toggleVisibilityHandler}
            >
              <Icon
                icon={isVisible ? OpenEye : CloseEye}
                className={cn("text-2xl text-default-400 pointer-events-none", isVisible && 'text-default-foreground')}
              />
            </button>
          </div>
        }
        errorMessage={
          <>
            {/* ✅ Rule Feedback for 'main' variant */}
            {errors[fieldName] && variant === 'main' && (
              <ul className='list-none p-0 rules'>
                {rulesToShow.map(rule => (
                  <li
                    key={rule.label}
                    className={cn('flex items-center gap-0.5', rule.valid ? 'text-success' : 'text-danger')}
                  >
                    {<Icon icon={rule.valid ? CheckCircle : CloseCircle} width={12} />}
                    <span>{t(rule.label)}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* ✅ Simple Error for 'confirm' variant */}
            {errors[fieldName] && variant === 'confirm' && (
              <p className="text-danger text-xs">
                {t(errors[fieldName]?.message as string)}
              </p>
            )}

            {/* ✅ Simple Error for 'none' variant */}
            {errors[fieldName] && variant === 'none' && (
              <p className="text-danger text-xs">
                {t(errors[fieldName]?.message as string)}
              </p>
            )}
          </>
        }
      />
    </div>
  )
}