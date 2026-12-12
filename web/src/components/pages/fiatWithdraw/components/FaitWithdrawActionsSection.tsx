'use client'
import React, { useEffect } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import { StepPrograssBox } from '../../deposit/component/StepPrograssBox'
import { CustomButton } from '@/components/elements/CustomButton'
import { SubmitWrapper } from './SubmitWrapper'
import { addToast, useDisclosure } from '@heroui/react'
import { fiatWithdrawSchema, FiatWithdrawSchemaT } from '../schema/fiatWithdrawSchema'
import { useFiatWithdrawStore } from '../hooks/useWithdrawStore'
import useFiatWithdrawCheckMutation from '../hooks/useFiatWithdrawCheckMutation'
import { FiatWithdrawVerifyModal } from './FiatWithdrawVerifyModal'
import useGetAllNetworksQuery from '@/queries/public/useGetAllNetworksQuery'
import { FiatWithdrawAmountInput } from './FiatWithdrawAmountInput'
import { useBalancesQuery } from '@/queries'
import { SelectShebaModal } from './SelectShebaModal'
import useGetUserInfoQuery from '@/queries/user/useGetUserInfoQuery'
import { BlockModal } from '@/components/elements/BlockModal'
import { useRouter } from 'next/navigation'
import { ROUTES } from '@/utils/routes'

export const FaitWithdrawActionsSection = () => {

    const { t } = useTranslation('dashboard')

    const { currencySymbol, setFee, setMinWithdraw, setAvailable, setUsername, setUserInfoData, setPrecision } = useFiatWithdrawStore()

    const { data: userInfoData, isFetched: userDataIsFetched } = useGetUserInfoQuery()
    const { mutate, data: checkWithdrawData, isPending } = useFiatWithdrawCheckMutation()
    const { data: fiatBalance } = useBalancesQuery({ fiatSymbol: currencySymbol })
    const { data: bankFields } = useGetAllNetworksQuery(currencySymbol)

    const disclosure = useDisclosure()
    const {push} = useRouter()

    const methods = useForm({
        resolver: yupResolver(fiatWithdrawSchema())
    })

    const { watch } = methods

    const amount = watch('amount')
    const toValue = watch('to')

    function onSubmitHandler(formData: FiatWithdrawSchemaT) {
        mutate(
            {
                amount: formData.amount.toString(),
                symbol: currencySymbol, // default: IRT
                to: formData.to,
                toType: 'CARDID',
                network: 'BANK'
            },
            {
                onSuccess: () => {
                    disclosure.onOpen()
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

    useEffect(() => {
        setFee(bankFields?.networks[0].feeWithdraw ?? '')
        setMinWithdraw(bankFields?.networks[0].minimumWithdraw ?? '')
        setAvailable(fiatBalance?.balances[0].available ?? '')
        setUsername({
            firstName: userInfoData?.firstName || '',
            lastName: userInfoData?.lastName || ''
        })
        setUserInfoData(userInfoData)
        setPrecision(Number(bankFields?.networks[0].precision))
    }, [bankFields, userInfoData])


    return (
        <div className='basis-full mdDesktop:basis-[600px] ltr:pl-16 rtl:pr-16'>
            <BlockModal actionBtn={t('user:identityBlockModal.cta')} description={t('user:identityBlockModal.des')} onAction={() => push(ROUTES.identityVerification)} open={!userInfoData?.isVerified && userDataIsFetched} />
            <BlockModal actionBtn={t('user:twoFaBlockModal.cta')} description={t('user:twoFaBlockModal.des')} onAction={() => push(ROUTES.link2fa)} open={!!userInfoData?.isVerified && !userInfoData.twoFaEnabled && userDataIsFetched} />
            <FormProvider {...methods}>
                <form className='flex flex-col gap-8' onSubmit={methods.handleSubmit(onSubmitHandler)}>
                    <StepPrograssBox title={t('withdraw:withdrawAmount.label')} isCurrent={!toValue || !checkWithdrawData?.trackId} isPassed={!!amount} stepNumber={1}>
                        <FiatWithdrawAmountInput />
                    </StepPrograssBox>
                    <StepPrograssBox title={t('shebaNumber')} isCurrent={!!amount} isPassed={!!toValue} stepNumber={2} isLastStep>
                        <SelectShebaModal />
                    </StepPrograssBox>
                    <SubmitWrapper>
                        <CustomButton color='primary' type='submit' isDisabled={isPending} isLoading={isPending}>{t('common:submit')}</CustomButton>
                    </SubmitWrapper>
                </form>
            </FormProvider>
            <FiatWithdrawVerifyModal {...disclosure} checkData={checkWithdrawData} watch={watch} />
        </div >
    )
}