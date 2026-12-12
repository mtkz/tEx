'use client'
import { CustomCard } from '@/components/elements/CustomCard'
import { CardBody, CardHeader } from '@heroui/react'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { SelectSpendCurrencyModal } from './SelectSpendCurrencyModal'
import { BuyCoinAmountInput } from './BuyCoinAmountInput'
import { useBuyCoinPriceStore } from '../store/useBuyCoinPriceStore'
import CurrencyDisplay from '@/components/elements/CurrencyDisplay'
import { useCoinPriceStore } from '@/components/pages/coinPrice/store/useCoinPriceStore'

interface BuyCoinInputWrapperProps {
    side: 'Buy' | 'Spend',

}

export const BuyCoinInputWrapper: React.FC<BuyCoinInputWrapperProps> = ({ side }) => {

    const { fromMaximum, fromMinimum, fromPrecision, toMaximum, toMinimum, toPrecision } = useBuyCoinPriceStore()
    const { baseSymbol, iconUrl } = useCoinPriceStore()

    const { t } = useTranslation('coin-price')

    return (
        <CustomCard>
            <CardHeader className='text-xs text-foreground-400 pb-1'>
                {side === 'Buy' ? t('youBuy') : t('youSpend')}
            </CardHeader>
            <CardBody className='flex-row justify-between items-center gap-4'>
                <div className='flex-1'>
                    {
                        side === 'Buy'
                            ?
                            <CurrencyDisplay
                                SymbolURL={iconUrl}
                                symbol={baseSymbol ?? '- -'}
                                direction="column"
                            />
                            :
                            <SelectSpendCurrencyModal />
                    }
                </div>
                <div className='flex-1'>
                    <BuyCoinAmountInput
                        minAmount={side === 'Buy' ? fromMinimum : toMinimum}
                        maxAmount={side === 'Buy' ? fromMaximum : toMaximum}
                        precision={side === 'Buy' ? fromPrecision : toPrecision}
                        fieldName={side}
                    />
                </div>
            </CardBody>
        </CustomCard>
    )
}
