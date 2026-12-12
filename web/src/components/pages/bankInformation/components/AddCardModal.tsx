'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { addToast, Alert, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, useDisclosure } from '@heroui/react'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@iconify/react'
import AddIcon from '@iconify-icons/solar/add-circle-bold'
import { AddBankInput } from './AddBankInput'
import { FormProvider, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { addBankFormSchema, AddBankFormSchemaT } from '../shema/addBankFormSchema'
import useAddBankAccountMutation from '../hooks/useAddBankAccountMutation'
import { UserInfoResponseT } from '@/queries/user/useGetUserInfoQuery'
import { useQueryClient } from '@tanstack/react-query'
import { useBankListStore } from '../hooks/useBankListStore'

export type UserInfoDataT = Pick<UserInfoResponseT, 'nationalId' | 'isVerified'>;

interface AddCardModalProps {
  userInfoData: UserInfoDataT | undefined
}

export const AddCardModal = ({userInfoData}:AddCardModalProps) => {

    const queryClient = useQueryClient()

    const {setPage} = useBankListStore()

    const { mutate, isPending } = useAddBankAccountMutation()

    const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure()

    const { t } = useTranslation('user')

    const methods = useForm({
        resolver: yupResolver(addBankFormSchema)
    })

    function submitHandler(fromData: AddBankFormSchemaT) {
        mutate(
            {
                cardNumber: fromData.cardNumber.replaceAll(' ', '')
            },
            {
                onSuccess: () => {
                    setPage(1)
                    queryClient.invalidateQueries({ queryKey: ['bankInfoQuery'] })
                    addToast({
                        title: t('addBankAccountSuccessMsg'),
                        color: 'success'
                    })
                    methods.reset()
                    onClose()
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
        <>
            <CustomButton onPress={onOpen} color='primary' fullWidth endContent={<Icon icon={AddIcon} width={24} />} className='capitalize'>{t('addBankAccount')}</CustomButton>
            <Modal
                isOpen={isOpen}
                onOpenChange={(open) => {
                    if (!open) methods.reset()
                    onOpenChange()
                }}
            >
                <ModalContent>
                    <ModalHeader className="flex flex-col gap-1">{t('addBankAccount')}</ModalHeader>
                    <FormProvider {...methods}>
                        <form onSubmit={methods.handleSubmit(submitHandler)}>
                            <ModalBody className='gap-6'>
                                <AddBankInput />
                                <Alert
                                    color="warning"
                                    title={t('addBankAlert', { nationalId: userInfoData?.nationalId || '- -' })}
                                    variant='faded'
                                />
                            </ModalBody>
                            <ModalFooter>
                                <CustomButton color='primary' fullWidth type='submit' isLoading={isPending} isDisabled={isPending}>{t('common:submit')}</CustomButton>
                            </ModalFooter>
                        </form>
                    </FormProvider>
                </ModalContent>
            </Modal>
        </>
    )
}
