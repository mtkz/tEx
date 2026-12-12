'use client'
import isEqual from 'lodash.isequal'
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useUserInfoMutation } from './useUserInfoMutation';
import { userFormSchema, UserFormSchemaType } from './userFormSchema';
import { UsernameField } from './UsernameField';
import { useProfileInfoQuery } from './useProfileInfoQuery';
import { GenderField } from './GenderField';
import { BioField } from './BioField';
import { useEffect, useMemo } from 'react';
import { addToast, CardBody, Skeleton } from '@heroui/react';
import { useUserInfoQuery } from '../useUserInfoQuery';
import { CustomButton } from '@/components/elements/CustomButton';
import { LocationField } from './LocationField';
import { useTranslation } from 'react-i18next';
import { CustomCard } from '@/components/elements/CustomCard';

export const UserFormCard = () => {
  const { data: userInfo, refetch: refetchUserInfo, isLoading: isUserLoading } = useUserInfoQuery()
  const { data: profileData, refetch: refetchProfile, isLoading: isProfileLoading } = useProfileInfoQuery()
  const mutation = useUserInfoMutation()
  const { t } = useTranslation('profile')

  const methods = useForm({
    resolver: yupResolver(userFormSchema),
    defaultValues: {},
  })

  const mergedProfileData = useMemo(() => {
    return { ...profileData, username: userInfo?.username }
  }, [userInfo, profileData])

  useEffect(() => {
    if (mergedProfileData) {
      methods.reset(mergedProfileData)
    }
  }, [mergedProfileData, methods])

  const currentValues = useWatch({ control: methods.control })

  const hasChanges = !isEqual(currentValues, mergedProfileData)

  const onSubmit = async (values: UserFormSchemaType) => {
    const updatedValues: Partial<UserFormSchemaType> = {}
    Object.entries(values).forEach(([key, value]) => {
      if (key === 'username') {
        if (value && value !== userInfo?.username) {
          updatedValues[key as keyof UserFormSchemaType] = value
        }
      } else if (value) {
        updatedValues[key as keyof UserFormSchemaType] = value
      }
    })

    mutation.mutate(updatedValues, {
      onSuccess: async () => {
        addToast({ title: t('savedMassage'), color: 'success' })
        await Promise.all([refetchUserInfo(), refetchProfile()])
        // mergedProfileData will update → form resets via useEffect → hasChanges recalculated → buttons disappear
      },
      onError: (error) => {
        addToast({ title: `${error}`, color: 'danger' })
      },
    })
  }

  const handleCancel = async () => {
    const [user, profile] = await Promise.all([refetchUserInfo(), refetchProfile()])
    const latestData = { ...profile?.data, username: user?.data?.username }
    methods.reset(latestData)
  }

  const isLoading = isUserLoading || isProfileLoading

    return (
        <CustomCard className='flex-1 max-smDesktop:order-2'>
            <CardBody className='px-6 py-8'>
                {isLoading ? (
                    <div className="grid grid-cols-2 gap-4 last:[&>*]:col-span-full">
                        <Skeleton className="h-12 w-full rounded-md" />
                        <Skeleton className="h-12 w-full rounded-md" />
                        <Skeleton className="h-12 w-full rounded-md" />
                        <Skeleton className="h-12 w-full rounded-md" />
                        <Skeleton className="h-24 w-full rounded-md col-span-2" />
                    </div>
                ) : (
                    <FormProvider {...methods}>
                        <form onSubmit={methods.handleSubmit(onSubmit)}>
                            <div className="grid grid-cols-2 gap-4 last:[&>*]:col-span-full">
                                <UsernameField apiUsername={userInfo?.username} />
                                <LocationField />
                                <GenderField />
                                <BioField />
                            </div>

                            {hasChanges && (
                                <div className="flex gap-2 mt-12 w-[216px]">
                                    <CustomButton
                                        size='md'
                                        className='flex-1'
                                        color='primary'
                                        type="submit"
                                        disabled={mutation.isPending}
                                        isLoading={mutation.isPending}
                                    >
                                        {mutation.isPending ? t('saving') : t('save')}
                                    </CustomButton>
                                    <CustomButton
                                        size='md'
                                        variant='bordered'
                                        type="button"
                                        onClick={handleCancel}
                                        isDisabled={mutation.isPending}
                                    >
                                        {t('cancel')}
                                    </CustomButton>
                                </div>
                            )}
                        </form>
                    </FormProvider>
                )}
            </CardBody>
        </CustomCard>
    );
};
