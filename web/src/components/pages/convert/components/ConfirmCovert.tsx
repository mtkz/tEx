'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { Divider, ModalBody, ModalFooter } from '@heroui/react'
import React from 'react'
import { useTranslation } from 'react-i18next'
import RecordData from '@/components/elements/RecordData'
import { RateDisplayWrapper } from './RateDisplayWrapper'
import { ConfirmConvertResponseT } from '../hooks/useConfirmConvertMutation'
import { useRouter } from 'next/navigation'
import { ROUTES } from '@/utils/routes'
import { ModalStatusIcon } from '@/components/elements/ModalStatusIcon'
import { useConvertStore } from '../hooks/useConvertStore'
import { useFormContext } from 'react-hook-form'
import { ConvertFormSchemaT } from '../schema/convertFormSchema'

interface ConfirmCovertProps {
    data: ConfirmConvertResponseT,
    onClose: () => void
}

export const ConfirmCovert = ({ data, onClose }: ConfirmCovertProps) => {

    const { reset: resetConvertStore } = useConvertStore()
    const { reset: resetFormValues } = useFormContext<ConvertFormSchemaT>()

    const { t } = useTranslation('convert')

    const { push } = useRouter()

    const resetHandler = () => {
        resetConvertStore()
        resetFormValues((state) => ({
            consumeSymbol: state.consumeSymbol,
            receivedSymbol: state.receivedSymbol,
            consumeAmount: "", // default
            receivedAmount: ""  // default
        }), {
            keepErrors: false,   // Clear all errors
            keepDirty: false,    // Reset dirty state
            keepIsSubmitted: false, // Reset submitted state
            keepTouched: false,  // Reset touched state
            keepIsValid: false,  // Reset valid state
            keepSubmitCount: false // Reset submit count
        })
        onClose()
    }

    return (
        <>
            <ModalBody className='flex-col gap-6'>
                <div className='flex flex-col items-center gap-4 '>
                    <ModalStatusIcon type='success' />
                    <div className='flex flex-col gap-1 items-center'>
                        <span className='font-semibold'>{t('convertSuccessfully')}</span>
                        <div className='text-xl-medium flex gap-1 rtl:flex-row-reverse'>
                            <span>{data.receivedAmount}</span>
                            <span>{data.receivedCurrency.symbol}</span>
                        </div>
                    </div>
                </div>
                <Divider />
                <div className='flex flex-col gap-3'>
                    <RecordData label={t('conversionRate')} isSlot slot={<RateDisplayWrapper isFirstContent={false} responseData={data} />} />
                    <RecordData label={t('convertedAmount')} isSlot slot={
                        <div className='flex gap-1 rtl:flex-row-reverse'>
                            <span>{data.receivedAmount}</span>
                            <span>{data.receivedCurrency.symbol}</span>
                        </div>
                    } />
                    <RecordData label={t('paymentMethod')} value={t('spotAccount')} />
                    <RecordData label={t('tradingFee')} value={data.fee} />
                </div>
            </ModalBody>
            <ModalFooter className='gap-8'>
                <CustomButton color='primary' variant='light' className='flex-1' onPress={() => push(ROUTES.orderHistory('convert-history'))}>
                    {t('goToAssets')}
                </CustomButton>
                <CustomButton color='primary' className='flex-1' onPress={() => resetHandler()}>
                    {t('common:ok')}
                </CustomButton>
            </ModalFooter>
        </>
    )
}
