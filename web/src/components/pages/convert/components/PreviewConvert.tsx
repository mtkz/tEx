'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import { addToast, Divider, ModalBody, ModalFooter } from '@heroui/react'
import React, { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { CurrencyAmountPreview } from './CurrencyAmountPreview'
import { Icon } from "@iconify/react"
import ArrowRightIcon from "@iconify-icons/solar/arrow-right-outline"
import { useFormContext } from 'react-hook-form'
import { useConvertStore } from '../hooks/useConvertStore'
import RecordData from '@/components/elements/RecordData'
import { RateDisplayWrapper } from './RateDisplayWrapper'
import { UseMutateFunction } from '@tanstack/react-query'
import { ConfirmConvertBodyT, ConfirmConvertResponseT } from '../hooks/useConfirmConvertMutation'
import { useConvertCountdownStore } from '../hooks/useConvertCountdownStore'

interface PreviewConvertProps {
    mutateFn: UseMutateFunction<ConfirmConvertResponseT, Error, ConfirmConvertBodyT, unknown>,
    isPending: boolean
}

interface ConvertFormValuesT {
  consumeSymbol: string
  receivedSymbol: string
  consumeAmount: number
}

export const PreviewConvert = ({ isPending, mutateFn }: PreviewConvertProps) => {

    const { t } = useTranslation('convert')
    const { watch } = useFormContext<ConvertFormValuesT>()
    const consumeSymbol = watch('consumeSymbol')
    const receivedSymbol = watch('receivedSymbol')
    const consumeAmount = watch('consumeAmount')
    const { convertRate: { consumeCurrencyIcon, receivedAmount, receivedCurrencyIcon, fee }, trackId, setIsClearRate } = useConvertStore()
    const { remaining } = useConvertCountdownStore()
    
    const mutateHandler = useCallback(() => {
        mutateFn({
            trackId
        },
            {
                onSuccess: () => {
                    setIsClearRate()
                },
                onError: (error) => {
                    addToast({
                        title: error.message,
                        color: 'danger'
                    })
                }
            }
        )
    },[trackId, setIsClearRate]) 


    return (
        <>
            <ModalBody className='flex-col gap-6'>
                <div className='flex items-center justify-between [&>*]:flex-1'>
                    <CurrencyAmountPreview symbol={consumeSymbol} amount={consumeAmount} iconUrl={consumeCurrencyIcon} side='FROM' />
                    <Icon icon={ArrowRightIcon} className='text-foreground-400' />
                    <CurrencyAmountPreview symbol={receivedSymbol} amount={receivedAmount} iconUrl={receivedCurrencyIcon} side='TO' />
                </div>
                <Divider />
                <div className='flex flex-col gap-3'>
                    <RecordData label={t('conversionRate')} isSlot slot={<RateDisplayWrapper isFirstContent={false} />} />
                    <RecordData label={t('paymentMethod')} value={t('spotAccount')} />
                    <RecordData label={t('tradingFee')} value={fee} />
                </div>
                <Divider />
                <div className='flex gap-1 w-full justify-center text-foreground-400'>
                    <span>{t('priceRefreshIn')}</span>
                    <span>{String(remaining ?? 0).padStart(2, '0')}s</span>
                </div>
            </ModalBody>
            <ModalFooter>
                <CustomButton color='primary' fullWidth onPress={mutateHandler} isLoading={isPending || !remaining} isDisabled={isPending || !remaining}>
                    {remaining ? t('common:convert') : t('refreshingPrice')}
                </CustomButton>
            </ModalFooter>
        </>
    )
}
