'use client'
import React, { useEffect } from 'react'
import { ConvertInputWrapper } from './ConvertInputWrapper'
import { useTranslation } from 'react-i18next'
import { AvailableBalance } from './headSlots/AvailableBalance'
import { FormProvider, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { convertFormSchema } from '../schema/convertFormSchema'
import { useParams, useRouter } from 'next/navigation'
import { ROUTES } from '@/utils/routes'
import { useConvertStore } from '../hooks/useConvertStore'
import { FillAllConvertAmountBtn } from './footerSlots/FillAllConvertAmountBtn'
import { SwapCurrencyBtn } from './SwapCurrencyBtn'
import { RateDisplayWrapper } from './RateDisplayWrapper'
import ConvertModal from './ConvertModal'

export const ConvertActionSection = () => {

  const { t } = useTranslation('convert')

  const { fromCoin } = useParams()
  const { replace } = useRouter()

  const { fromCoinBalance, toCoinBalance } = useConvertStore()

  const methods = useForm({
    resolver: yupResolver(convertFormSchema)
  })

  const consumeSymbol = methods.watch('consumeSymbol')
  const receivedSymbol = methods.watch('receivedSymbol')

  useEffect(() => {
    if (!consumeSymbol) return
    const newPath = ROUTES.convert(consumeSymbol)
    if (!window.location.pathname.includes(newPath)) {
      replace(newPath)
    }
  }, [consumeSymbol, replace])

  useEffect(() => {
    const title = t('head:convertTradePage.title', { base: consumeSymbol, quote: receivedSymbol })

    document.title = title
  }, [consumeSymbol, receivedSymbol, t])

  return (
    <FormProvider {...methods}>
      <div className='flex flex-col gap-4 items-center w-full'>
        <div className='flex flex-col gap-2 w-full relative'>
          <ConvertInputWrapper
            label={t('convertInputWrapper.label.from')}
            headSlot={<AvailableBalance balance={fromCoinBalance.available} symbol={consumeSymbol} isAddFund/>}
            footerSlot={<FillAllConvertAmountBtn available={fromCoinBalance.available} />}
            side='FROM'
            symbol={receivedSymbol}
          />
          <div className='absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 z-10'>
            <SwapCurrencyBtn />
          </div>
          <ConvertInputWrapper
            label={t('convertInputWrapper.label.to')}
            headSlot={<AvailableBalance balance={toCoinBalance.available} symbol={receivedSymbol} />}
            side='TO'
            symbol={fromCoin as string}
          />
        </div>
        <RateDisplayWrapper />
        <ConvertModal />
      </div>
    </FormProvider>
  )
}
