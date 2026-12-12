'use client'
import { Modal, ModalBody, ModalContent, ModalFooter, useDisclosure } from '@heroui/react';
import React, { useEffect } from 'react'
import { CustomButton } from './CustomButton';
import { ModalStatusIcon } from './ModalStatusIcon';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

interface BlockModalProps {
    description: string,
    actionBtn: string,
    onAction: () => void,
    open: boolean
}

export const BlockModal = ({ description, actionBtn, onAction, open }: BlockModalProps) => {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const { t } = useTranslation('user')

    const { back } = useRouter()

    useEffect(() => {
        if (open) {
            console.log('useDisclosure', open)
            onOpen()
        }
    }, [open, onOpen])

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} hideCloseButton isDismissable={false}>
            <ModalContent>
                <ModalBody className='gap-3 items-center pt-6 pb-4'>
                    <ModalStatusIcon type='warning' />
                    <div className='flex flex-col gap-1 items-center'>
                        <span className='text-2xl-medium text-center'>{t('blockModalTitle')}</span>
                        <span className='text-foreground-400 text-center'>{description}</span>
                    </div>
                </ModalBody>
                <ModalFooter className=''>
                    <CustomButton color='secondary' variant='solid' onPress={onAction} className='flex-1'>
                        {actionBtn}
                    </CustomButton>
                    <CustomButton variant="light" onPress={back}>
                        {t('common:back')}
                    </CustomButton>
                </ModalFooter>
            </ModalContent>
        </Modal>
    )
}
