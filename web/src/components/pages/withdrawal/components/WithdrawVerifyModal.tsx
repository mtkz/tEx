'use client'
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@heroui/react';
import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next';
import { AddressWithdrawDetails } from './AddressWithdrawDetails';
import { WithdrawCheckResponseT } from '../hooks/useWithdrawCheckMutation';
import { UseFormWatch } from 'react-hook-form';
import { WithdrawCheckSchemaType } from '../schema/withdrawCheckSchema';
import { WithdrawVerifyForm } from '../verifyForms/WithdrawVerifyForm';
import { InternalWithdrawDetails } from './InternalWithdrawDetails';

interface WithdrawVerifyModalProps {
    isOpen: boolean,
    onOpenChange: (key: boolean) => void,
    onClose: () => void,
    checkData: WithdrawCheckResponseT | undefined,
    watch: UseFormWatch<WithdrawCheckSchemaType>
}

export const WithdrawVerifyModal = ({ isOpen, onOpenChange, checkData, onClose, watch }: WithdrawVerifyModalProps) => {

    const { t } = useTranslation()

    const amount = watch('amount')
    const currencySymbol = watch('currencySymbol')
    const address = watch('address')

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
                                    <div className='text-2xl-semibold flex gap-1 rtl:flex-row-reverse'>
                                        <span>{amount}</span>
                                        <span>{currencySymbol}</span>
                                    </div>
                                </div>
                                <div className='p-2 rounded-small bg-default-surface w-full'>
                                    {
                                        address
                                            ?
                                            <AddressWithdrawDetails watch={watch} />
                                            :
                                            <InternalWithdrawDetails watch={watch} />
                                    }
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
