'use client'
import React, { useEffect } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { Skeleton } from '@heroui/react'
import useDepositAddressMutation from '../hooks/useDepositAddressMutation'
import { depositFormSechma } from '../schema/depositFormSechma'
import { SelectCurrencyModal } from './SelectCurrencyModal'
import { SelectNetworkModal } from './SelectNetworkModal'
import { AddressWrapper } from './AddressWrapper'
import { DetailWrapper } from './DetailWrapper'
import { StepPrograssBox } from './StepPrograssBox'
import { ContractAddress } from './ContractAddress'
import RecordData from '@/components/elements/RecordData'
import { useAppendToSearchParams } from '@/hooks'
import { useTranslation } from 'react-i18next'


export const DepositActionsSection = () => {
    const { mutate, data, isPending, reset } = useDepositAddressMutation()

    const {t} = useTranslation()

    const methods = useForm({
        resolver: yupResolver(depositFormSechma),
    })

    const { watch, getValues, setValue } = methods
    const networkSymbol = watch('networkSymbol')
    const currencySymbol = watch('currencySymbol')

    //  When currency changes → reset deposit address & clear network
    useEffect(() => {
        if (!currencySymbol) return
        reset() // clear old API data
        setValue('networkSymbol', '', { shouldValidate: true }) // clear network field
    }, [currencySymbol, reset, setValue])

    //  When network changes → fetch new deposit address
    useEffect(() => {
        if (!networkSymbol) return
        const currency = getValues('currencySymbol')
        if (!currency) return
        mutate({ currencySymbol: currency, networkSymbol })
    }, [networkSymbol, mutate, getValues])

    useAppendToSearchParams([{key: 'currency', value: currencySymbol}])

    return (
        <div className='basis-full mdDesktop:basis-[600px] flex flex-col gap-8 ltr:pl-16 rtl:pr-16'>
            <FormProvider {...methods}>
                <StepPrograssBox title={t('common:currency')} isCurrent={!networkSymbol || !data?.address} isPassed={!!currencySymbol} stepNumber={1}>
                    <SelectCurrencyModal isShortcut={!data?.address}/>
                </StepPrograssBox>
                <StepPrograssBox title={t('spot:network')} isCurrent={!!currencySymbol && (!networkSymbol || !data?.address)} isPassed={!!currencySymbol && !!networkSymbol} stepNumber={2}>
                    <SelectNetworkModal />
                    {data?.currency.contractAddress && data?.currency.contractAddress !== '0' && <RecordData label='Contract Address' isSlot slot={<ContractAddress address={data?.currency.contractAddress}/>}/>}
                </StepPrograssBox>
            </FormProvider>

            <StepPrograssBox title={t('deposit:depositAddress')} isCurrent={!!currencySymbol && !!networkSymbol && !!data?.address} isLastStep stepNumber={3}>
                <div className='flex flex-col gap-3'>
                    {isPending ? (
                        <Skeleton className='w-full h-32' />
                    ) : (
                        data?.address && <AddressWrapper address={data?.address} memo={data?.memo} />
                    )}
                    {isPending ? (
                        <Skeleton className='w-full h-28' />
                    ) : (
                        data?.currency && <DetailWrapper data={data} />
                    )}
                </div>
            </StepPrograssBox>
        </div>
    )
}