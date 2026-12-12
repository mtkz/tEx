'use client'
import React from 'react'
import { useDeleteMutation } from './useDeleteOrderMutation'
import { Icon } from '@iconify/react';
import PaperBin from '@iconify-icons/solar/paper-bin-outline';
import { CustomButton } from '@/components/elements/CustomButton';
import { addToast, Spinner } from '@heroui/react';
import { useTranslation } from 'react-i18next';

interface DeleteOrderBtnProps {
    orderId?: string
}

export const DeleteOrderBtn = ({ orderId }: DeleteOrderBtnProps) => {

    const { mutate, isPending } = useDeleteMutation()
    const { t } = useTranslation('table')

    function deleteOrderHandler() {
        mutate(orderId, {
            onSuccess: () => {
                addToast({
                    title: t(orderId ? 'deleteOrder.success.single' : 'deleteOrder.success.all'),
                    color: 'success'
                })
            },
            onError: (error) => {
                addToast({
                    title: t(error.message),
                    color: 'danger'
                })
            }
        })
    }

    return (
        <>
            {
                !orderId
                    ?
                    <CustomButton className='font-bold' color='primary' onPress={deleteOrderHandler} size='fitIcon' variant='light' startContent={isPending && <Spinner />} isDisabled={isPending}>
                        {t('cancelAll')}
                    </CustomButton>
                    :
                    <CustomButton onPress={deleteOrderHandler} isIconOnly size="fitIcon" variant="light">
                        <Icon icon={PaperBin} />
                    </CustomButton>
            }
        </>
    )
}
