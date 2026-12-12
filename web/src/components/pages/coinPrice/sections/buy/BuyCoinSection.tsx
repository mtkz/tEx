'ues client'
import { CustomCard } from '@/components/elements/CustomCard'
import React from 'react'
import { BuyCoinInputWrapper } from './components/BuyCoinInputWrapper'
import { BuyCoinRateDisplay } from './components/BuyCoinRateDisplay'
import { CustomButton } from '@/components/elements/CustomButton'
import { useTranslation } from 'react-i18next'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ROUTES } from '@/utils/routes'

export const BuyCoinSection = () => {

    const {t} = useTranslation('common')
    const {coin_symbol} = useParams<{coin_symbol: string}>()

    return (
        <section>
            <CustomCard className='border border-divider bg-transparent p-4 gap-4'>
                <BuyCoinInputWrapper side='Buy'/>
                <BuyCoinRateDisplay/>
                <BuyCoinInputWrapper side='Spend'/>
                <CustomButton as={Link} href={ROUTES.convert(coin_symbol)} color='primary' fullWidth>
                    {t('buy', {item: coin_symbol.toUpperCase()})}
                </CustomButton>
            </CustomCard>
        </section>
    )
}
