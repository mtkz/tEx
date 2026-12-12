'use client'

import { Input, Spinner } from '@heroui/react'
import { Controller, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useUserNameMutation } from '@/components/pages/profile/edit/useUserNameMutation'
import { cn } from '@/lib/utils'
import { useEffect, useMemo, useState } from 'react'
import { debounce } from 'lodash'
import CheckIcon from '@iconify-icons/solar/check-circle-bold'
import CloseIcon from '@iconify-icons/solar/close-circle-bold'
import { Icon } from '@iconify/react'
import type { UserFormSchemaType } from './userFormSchema'

export const UsernameField = ({ apiUsername }: { apiUsername: string | undefined }) => {
  const { control, watch } = useFormContext<UserFormSchemaType>()
  const { t } = useTranslation('profile')
  const { mutate, isPending } = useUserNameMutation()

  const [isAvailable, setIsAvailable] = useState<boolean | undefined>()
  const [hasInteracted, setHasInteracted] = useState(false) // only true after user input
  const username = watch('username')

  // Debounced API call
  const debouncedCheck = useMemo(
    () =>
      debounce((u: string) => {
        mutate(
          { username: u },
          {
            onSuccess: (res) => setIsAvailable(res.available),
            onError: () => setIsAvailable(false),
          }
        )
      }, 500),
    [mutate]
  )

  // Trigger checks only after user input
  useEffect(() => {
    if (!hasInteracted) return
    if (!username) {
      setIsAvailable(undefined)
      return
    }
    debouncedCheck(username)
  }, [username, hasInteracted, debouncedCheck])

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      debouncedCheck.cancel()
    }
  }, [debouncedCheck])

  const showIcon = username && isAvailable !== undefined
  const icon = isAvailable ? CheckIcon : CloseIcon
  const iconColor = isAvailable ? 'text-success' : 'text-danger'
  const ariaLabel = isAvailable ? t('available') : t('usernameTaken')

  return (
    <Controller
      name="username"
      control={control}
      render={({ field, fieldState }) => (
        <Input
          size="lg"
          radius="sm"
          variant="bordered"
          label={t('nickname')}
          placeholder={t('nicknamePlaceholder')}
          labelPlacement="outside"
          isInvalid={!!fieldState.error}
          errorMessage={fieldState.error?.message}
          endContent={
            apiUsername === username
              ? null // hide endContent if unchanged from original API value
              : isPending
                ? <Spinner color="primary" />
                : showIcon
                  ? (
                    <Icon
                      className={cn(iconColor)}
                      width={24}
                      icon={icon}
                      aria-label={ariaLabel}
                    />
                  )
                  : null
          }
          {...field}
          onChange={(e) => {
            if (!hasInteracted) setHasInteracted(true) // mark only after first user change
            field.onChange(e)
          }}
        />
      )}
    />
  )
}