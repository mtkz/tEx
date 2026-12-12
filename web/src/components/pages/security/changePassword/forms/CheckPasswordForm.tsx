'use client'
import { yupResolver } from '@hookform/resolvers/yup'
import React from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { passwordCheckSchema, PasswordCheckSchemaType } from '../schema/passwordCheckSchema'
import { PasswordInput } from '@/components/pages/auth/PasswordInput'
import { CustomButton } from '@/components/elements/CustomButton'
import { useTranslation } from 'react-i18next'
import useCheckPasswordMutation, { BodyT } from '../hooks/useCheckPasswordMutation'
import { addToast } from '@heroui/react'
import { CHANGE_PASS_STEPS, useChangePasswordStore } from '../hooks/useChangePasswordStore'

export const CheckPasswordForm = () => {

  const { t } = useTranslation()

  const { mutate, isPending } = useCheckPasswordMutation()

  const {setData , setStep} = useChangePasswordStore()

  const methods = useForm({
    resolver: yupResolver(passwordCheckSchema)
  })

  function onSubmit(data: PasswordCheckSchemaType) {
    const payload: BodyT = {
      newPassword: data.newPassword,
      oldPassword: data.oldPassword
    }
    mutate(
      payload,
      {
        onSuccess: (response) => {
          setData(response)
          setStep(CHANGE_PASS_STEPS.Verify)
        },
        onError: (err) => {
          addToast({
            title: err.message,
            color: 'danger'
          })
        }
      }
    )
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className='flex flex-col gap-6'>

        <PasswordInput name='oldPassword' label='oldPassword' variant='none' />
        <PasswordInput name='newPassword' label='newPass' />
        <PasswordInput name='confirmNewPassword' label='confirmNewPass' variant='confirm' />

        <CustomButton color='primary' type='submit' className='mt-2' isLoading={isPending} isDisabled={isPending}>{t('common:next')}</CustomButton>

      </form>
    </FormProvider>
  )
}
