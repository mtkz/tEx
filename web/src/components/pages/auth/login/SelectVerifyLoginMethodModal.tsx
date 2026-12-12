import { Modal, ModalBody, ModalContent, useDisclosure } from '@heroui/react';
import React, { useEffect } from 'react'
import { useLoginStore } from './useLoginStore';
import { MethodBtn } from './MethodBtn';
import { useTranslation } from 'react-i18next';
import { CustomButton } from '@/components/elements/CustomButton';

export const SelectVerifyLoginMethodModal = () => {

    const {t} = useTranslation('auth')

    const { enabled2fa, showEmail, showMobile } = useLoginStore(state => state.verificationMethod)
    const { method } = useLoginStore(state => state.loginMethod)
    const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

    const isEmailDisabled = !showEmail;
    const isMobileDisabled = !showMobile;
    const is2FADisabled = !enabled2fa;

    useEffect(() => {
        onClose()
    }, [method])

    return (
        <>
            <CustomButton onPress={onOpen} variant='light' color='primary'>{t(`switchVerifyModal.btn`)}</CustomButton>
            <Modal isOpen={isOpen} onOpenChange={onOpenChange} size='xl'>
                <ModalContent>
                    <ModalBody className='flex flex-col gap-4 p-6 items-center'>
                        <div className='text-2xl-semibold'>{t(`switchVerifyModal.title`)}</div>
                        <MethodBtn method='2FA' isDisable={is2FADisabled} isSelected={method === '2FA'} />
                        <MethodBtn method='EMAIL' value={showEmail} isDisable={isEmailDisabled} isSelected={method === 'EMAIL'} />
                        <MethodBtn method='PHONE' value={showMobile} isDisable={isMobileDisabled} isSelected={method === 'PHONE'} />
                    </ModalBody>
                </ModalContent>
            </Modal>
        </>
    );
}
