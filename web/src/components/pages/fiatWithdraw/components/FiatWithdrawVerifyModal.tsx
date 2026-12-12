'use client'
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@heroui/react';
import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next';
import { FiatWithdrawSchemaT } from '../schema/fiatWithdrawSchema';
import { UseFormWatch } from 'react-hook-form';
import { useFiatWithdrawStore } from '../hooks/useWithdrawStore';
import { WithdrawVerifyForm } from '../../withdrawal/verifyForms/WithdrawVerifyForm';
import { FiatWithdrawCheckResponseT } from '../hooks/useFiatWithdrawCheckMutation';
import { FiatWithdrawConfirmDetails } from './FiatWithdrawConfirmDetails';

interface FiatWithdrawVerifyModalProps {
    isOpen: boolean,
    onOpenChange: (key: boolean) => void,
    onClose: () => void,
    checkData: FiatWithdrawCheckResponseT | undefined,
    watch: UseFormWatch<FiatWithdrawSchemaT>
}

export const FiatWithdrawVerifyModal = ({ isOpen, onOpenChange, checkData, onClose, watch }: FiatWithdrawVerifyModalProps) => {

    const { t } = useTranslation()

    const { currencySymbol } = useFiatWithdrawStore()

    const amount = watch('amount')

    useEffect(() => { if (!checkData) onClose() }, [checkData])

    return (
        <>
            <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
                <ModalContent>
                    {() => (
                        <>
                            <ModalHeader className="font-semibold">{t('withdraw:withdrawalDetails')}</ModalHeader>
                            <ModalBody className='flex flex-col items-center gap-4'>
                                <div className='flex flex-col gap-1 items-center'>
                                    <span className='text-sm text-foreground-400'>{t('spot:amount')}</span>
                                    <div className='text-2xl-semibold flex gap-1'>
                                        <span>{amount}</span>
                                        <span>{t(`${currencySymbol}`)}</span>
                                    </div>
                                </div>
                                <div className='p-4 rounded-small bg-default-surface w-full'>
                                    <FiatWithdrawConfirmDetails />
                                </div>
                            </ModalBody>
                            <ModalFooter className='block'>
                                {checkData && <WithdrawVerifyForm checkInfoData={checkData} />}
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    );
}
