'use client'
import React, { useEffect, useState } from 'react'
import { AvatarItemT, useAvatarsListQuery } from './useAvatarsListQuery'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter
} from '@heroui/modal'
import { addToast, Avatar, Skeleton } from '@heroui/react'
import { CustomButton } from '@/components/elements/CustomButton'
import { Icon } from '@iconify/react'
import editIcon from '@iconify-icons/solar/pen-new-round-outline'
import { useUserInfoMutation } from '../useUserInfoMutation'
import { useTranslation } from 'react-i18next'
import useGetUserInfoQuery from '@/queries/user/useGetUserInfoQuery'

export const EditProfilePhoto = () => {
  const AVATAR_PLACEHOLDER_COUNT = 6;

  const { t } = useTranslation('profile')

  const [isOpen, setIsOpen] = useState(false)

  const { data: profileData, refetch: refetchProfileData, isLoading: isProfileLoading } = useGetUserInfoQuery()
  const { data: avatarsListData, isLoading: isAvatarsLoading } = useAvatarsListQuery()
  const { mutate: avatarMuate, isPending } = useUserInfoMutation()

  const [displayAvatar, setDisplayAvatar] = useState<AvatarItemT>({
    id: 0,
    url: ''
  })

  const updateDisplayAvatar = () => {
    const defaultId = profileData?.avatar || avatarsListData?.avatar?.[0]?.id || 0
    const defaultUrl = profileData?.avatarURL || avatarsListData?.avatar?.[0]?.url || ''
    setDisplayAvatar({ id: defaultId, url: defaultUrl })
  }

  useEffect(() => {
    updateDisplayAvatar()
  }, [avatarsListData, profileData])

  const submitHandler = () => {
    avatarMuate({ avatarId: displayAvatar.id }, {
      onSuccess: async () => {
        await refetchProfileData()
        addToast({
          title: t('avatarSavedMassage'),
          color: 'success'
        })
        setIsOpen(false)
      },
      onError: (error) => {
        addToast({
          title: `${error}`,
          color: 'danger'
        })
      }
    })
  }

  const cancelHandler = () => {
    updateDisplayAvatar()
    setIsOpen(false)
  }

  return (
    <>
      <div className='relative w-14 h-14 rounded-full'>
        {isProfileLoading ? (
          <Skeleton className="w-full h-full rounded-full" />
        ) : profileData?.avatarURL ? (
          <Image fill src={profileData?.avatarURL} alt='profile avatar' className='object-cover rounded-full shadow-inner' />
        ) : (
          <Avatar size='lg' className='w-full h-full' classNames={{ base: "dark:bg-default bg-white border border-2 border-divider" }} />
        )}
        {!isProfileLoading && (
          <CustomButton
            className='absolute bottom-0 right-0 translate-x-1/4  p-1'
            onClick={() => setIsOpen(true)}
            isIconOnly
            color='primary'
            radius='full'
            size='fitIcon'
          >
            <Icon icon={editIcon} width={18} />
          </CustomButton>
        )}
      </div>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        placement="center"
        scrollBehavior="inside"
        backdrop="opaque"
        isDismissable={true}
      >
        <ModalContent>
          <ModalHeader>{t('updateAvatar')}</ModalHeader>
          <ModalBody>
            <div className='flex flex-col gap-14'>
              <div className='w-full flex justify-center'>
                <div className='relative w-32 h-32 smDesktop:w-[219px] smDesktop:h-[219px] rounded-full max-smDesktop:order-1'>
                  {isAvatarsLoading ? (
                    <Skeleton className="w-full h-full rounded-full" />
                  ) : displayAvatar.url ? (
                    <Image fill src={displayAvatar.url} alt='profile avatar' className='object-cover rounded-full' />
                  ) : (
                    <Avatar size='lg' isBordered className='w-full h-full !ring-divider' />
                  )}
                </div>
              </div>
              <div className="flex items-center flex-wrap gap-4">
                {isAvatarsLoading
                  ? Array.from({ length: AVATAR_PLACEHOLDER_COUNT }).map((_, i) => (
                    <Skeleton key={i} className="w-14 h-14 rounded-full" />
                  ))
                  : avatarsListData?.avatar?.map((avatar) => {
                    const isSelected = displayAvatar.id === avatar.id
                    return (
                      <label
                        key={avatar.id}
                        className={cn(
                          "relative block w-14 h-14 cursor-pointer rounded-full overflow-hidden p-1 ring-2 transition-all duration-200 hover:shadow-md",
                          isSelected ? "ring-primary" : "ring-transparent"
                        )}
                      >
                        <input
                          type="radio"
                          name="default-avatar"
                          value={avatar.id}
                          checked={isSelected}
                          onChange={() => setDisplayAvatar({ id: avatar.id, url: avatar.url })}
                          className="hidden"
                        />
                        <Image
                          src={avatar.url}
                          alt={"Avatar" + avatar.id}
                          fill
                          className="rounded-full object-cover !w-[90%] !h-[90%] !inset-[3px]"
                        />
                      </label>
                    )
                  })}
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <div className='flex gap-2 w-full'>
              <CustomButton
                color='primary'
                className="flex-1"
                size='md'
                isLoading={isPending}
                isDisabled={isPending}
                onClick={submitHandler}
              >
                {isPending ? t('common:saving') : t('common:save')}
              </CustomButton>
              <CustomButton
                size='md'
                variant='bordered'
                isDisabled={isPending}
                onClick={cancelHandler}
              >
                {t('common:cancel')}
              </CustomButton>
            </div>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  )
}