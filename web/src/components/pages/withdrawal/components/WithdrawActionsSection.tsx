'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { FormProvider, useForm, UseFormWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useAppendToSearchParams } from '@/hooks'
import { useTranslation } from 'react-i18next'
import { withdrawCheckSchema, WithdrawCheckSchemaType } from '../schema/withdrawCheckSchema'
import { StepPrograssBox } from '../../deposit/component/StepPrograssBox'
import useWithdrawCheckMutation, { WithdrawToTypeT } from '../hooks/useWithdrawCheckMutation'
import { WithdrawAmountInput } from './WithdrawAmountInput'
import { RemarkInput } from './RemarkInput'
import { CustomTabs } from '@/components/elements'
import { WithdrawAddressTab } from './WithdrawAddressTab'
import { WITHDRAW_INTERNAL_TABS, WithdrawInternalTab } from './WithdrawInternalTab'
import { CustomButton } from '@/components/elements/CustomButton'
import { SelectCurrencyModal } from './SelectCurrencyModal'
import { SubmitWrapper } from './SubmitWrapper'
import { addToast, useDisclosure } from '@heroui/react'
import { WithdrawVerifyModal } from './WithdrawVerifyModal'
import { MemoInput } from './MemoInput'
import { useWithdrawStore } from '../hooks/useWithdrawStore'
import { BlockModal } from '@/components/elements/BlockModal'
import { ROUTES } from '@/utils/routes'
import useGetUserInfoQuery from '@/queries/user/useGetUserInfoQuery'
import { useRouter } from 'next/navigation'

enum TABS {
    Address = 'address',
    Internal = 'internal'
}

export const WithdrawActionsSection = () => {

    const [selectedTab, setSelectedTab] = useState(TABS.Address)
    const [selectedInternalTab, setSelectedInternalTab] = useState<WITHDRAW_INTERNAL_TABS>(WITHDRAW_INTERNAL_TABS.Email)

    const { requiredMemo, supportsMemo, setPrecision } = useWithdrawStore()

    const { mutate, data, isPending, reset } = useWithdrawCheckMutation()
    const { data: userInfoData, isFetched: userDataIsFetched } = useGetUserInfoQuery()

    const disclosure = useDisclosure()
    const { push } = useRouter()

    const { t } = useTranslation()

    const tabs = [
        {
            key: TABS.Address,
            title: t('common:address'),
            content: <WithdrawAddressTab />
        },
        {
            key: TABS.Internal,
            title: t('common:internal'),
            content: <WithdrawInternalTab onChangeTab={(tab) => setSelectedInternalTab(tab)} />
        }
    ]

    const methods = useForm({
        resolver: yupResolver(withdrawCheckSchema(
            {
                withAddress: selectedTab === TABS.Address,
                withEmail: selectedTab === TABS.Internal && selectedInternalTab === WITHDRAW_INTERNAL_TABS.Email,
                withMobile: selectedTab === TABS.Internal && selectedInternalTab === WITHDRAW_INTERNAL_TABS.Phone,
                withUid: selectedTab === TABS.Internal && selectedInternalTab === WITHDRAW_INTERNAL_TABS.UID,
                memoRequired: selectedTab === TABS.Address && requiredMemo
            }
        )),
    })

    const { watch, getValues, setValue } = methods
    const networkSymbol = watch('networkSymbol')
    const currencySymbol = watch('currencySymbol')
    const address = watch('address')
    const phone = watch('mobile')
    const email = watch('email')
    const uid = watch('uid')
    const amount = watch('amount')
    const memo = watch('memo')
    const remark = watch('remark')

    //  When currency changes → reset deposit address & clear network
    useEffect(() => {
        if (!currencySymbol) return
        reset() // clear old API data
        setValue('networkSymbol', '', { shouldValidate: true }) // clear network field
        setValue('amount', 0, { shouldValidate: false })
    }, [currencySymbol, reset, setValue, selectedTab])

    const returnTo = useMemo(() => {
        if (selectedTab === TABS.Address) return { toType: 'ADDRESS', to: address }
        switch (selectedInternalTab) {
            case WITHDRAW_INTERNAL_TABS.Email:
                return { toType: 'EMAIL', to: email }
            case WITHDRAW_INTERNAL_TABS.Phone:
                return { toType: 'PHONE', to: phone ? `+98${phone}` : undefined }
            case WITHDRAW_INTERNAL_TABS.UID:
                return { toType: 'UID', to: uid }
        }
    }, [selectedInternalTab, selectedTab, address, email, phone, uid])

    function onSubmitHandler() {
        mutate(
            {
                amount: amount.toString(),
                symbol: currencySymbol,
                to: returnTo.to as string,
                toType: returnTo.toType as WithdrawToTypeT,
                ...(selectedTab === TABS.Address ? { network: networkSymbol } : { network: 'INTERNAL' }),
                ...((selectedTab === TABS.Address && requiredMemo) ? { memo } : {}),
                ...(remark ? { remark } : {}),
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
        const { currencySymbol } = getValues()
        methods.reset(
            { currencySymbol, amount: 0, address: '', networkSymbol: '', email: '', memo: '', mobile: '', uid: '' }, // preserve currencySymbol
        )
        setPrecision(0)
    }, [selectedTab])


    useAppendToSearchParams([{ key: 'currency', value: currencySymbol }, { key: 'transfer-type', value: selectedTab }])


    return (
        <div className='basis-full mdDesktop:basis-[600px] ltr:pl-16 rtl:pr-16'>
            <BlockModal actionBtn={t('user:twoFaBlockModal.cta')} description={t('user:twoFaBlockModal.des')} onAction={() => push(ROUTES.link2fa)} open={!userInfoData?.twoFaEnabled && userDataIsFetched} />
            <FormProvider {...methods}>
                <form className='flex flex-col gap-8' onSubmit={methods.handleSubmit(onSubmitHandler)}>
                    <StepPrograssBox title={t('common:currency')} isCurrent={!networkSymbol || !data?.trackId} isPassed={!!currencySymbol} stepNumber={1}>
                        <SelectCurrencyModal isShortcut={!data?.trackId} />
                    </StepPrograssBox>
                    <StepPrograssBox title={t('withdraw:withdrawTo')} isCurrent={!!currencySymbol && (!networkSymbol || !address)} isPassed={!!currencySymbol && !!networkSymbol && !!address} stepNumber={2} isLastStep={selectedTab !== TABS.Address}>
                        <CustomTabs size='lg' items={tabs} onChange={(key) => setSelectedTab(key as TABS)} />
                    </StepPrograssBox>

                    {
                        selectedTab === TABS.Address
                        &&
                        <StepPrograssBox title={t('withdraw:withdrawAmount.label')} isCurrent={!!currencySymbol && !!networkSymbol && !!address} isHidden={!networkSymbol || !address} isLastStep stepNumber={3}>
                            <div className='flex flex-col gap-4'>
                                <WithdrawAmountInput />
                                {supportsMemo && <MemoInput />}
                                <RemarkInput />
                            </div>
                        </StepPrograssBox>
                    }

                    {
                        (!!currencySymbol && !!networkSymbol && !!address) || (selectedTab === TABS.Internal)
                            ?
                            <SubmitWrapper type={selectedTab === TABS.Address ? 'Address' : 'Internal'} currency={currencySymbol}>
                                <CustomButton color='primary' type='submit' isDisabled={isPending} isLoading={isPending}>{t('common:submit')}</CustomButton>
                            </SubmitWrapper>
                            :
                            null
                    }

                </form>
            </FormProvider>
            <WithdrawVerifyModal {...disclosure} checkData={data} watch={watch as UseFormWatch<WithdrawCheckSchemaType>} />
        </div >
    )
}