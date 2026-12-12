'use client'
import { CustomCard, CustomCardProps } from '@/components/elements/CustomCard'
import { CardBody, CardHeader, Chip, cn } from '@heroui/react'
import Image from 'next/image'
import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@iconify/react'
import CheckIcon from '@iconify-icons/solar/check-circle-bold'
import { BankCardT } from '@/queries/user/useGetUserBankInfoQuery'
import { BankCardOptions } from './BankCardOptions'
import { formatBankValue } from '@/utils/formatBankValue'

type CardDataT = Omit<BankCardT, 'createdAt'>

interface BankCardProps extends Pick<CustomCardProps, 'classNames'> {
    cardData: CardDataT,
    cardNumbersAlignment?: 'center' | 'start',
    order?: 'firstCard' | 'firstIban'
}

export const BankCard = ({ cardData: { bank, iban, id, number }, cardNumbersAlignment, classNames, order }: BankCardProps) => {

    const { t, i18n } = useTranslation('user');
    const currentLocale = i18n.language;

    const numbersData = useMemo(() => {
        switch (order) {
            case 'firstCard':
                return {
                    firstRow: formatBankValue(number, 'card'),
                    secondeRow: formatBankValue(iban, 'shaba')
                }
            case 'firstIban':
                return {
                    firstRow: formatBankValue(iban, 'shaba'),
                    secondeRow: formatBankValue(number, 'card')
                }
            default:
                return {
                    firstRow: formatBankValue(number, 'card'),
                    secondeRow: formatBankValue(iban, 'shaba')
                }
        }
    }, [order])

    return (
        <CustomCard className='bg-default-surface relative min-h-fit p-3' classNames={classNames}>
            <Image src={bank.iconUrl} alt='watermark' height={194} width={152} className='ltr:-right-10 rtl:-left-10 absolute opacity-10 blur-[1px]' />
            <CardHeader className='justify-between items-center'>
                <div className='flex items-center gap-2'>
                    <Image src={bank.iconUrl} alt={bank.enName} width={24} height={24} quality={100} />
                    <span className='text-sm'>{currentLocale === 'fa' ? bank.faName : bank.enName}</span>
                    <Chip startContent={<Icon icon={CheckIcon} width={20} />} color='success'>{t('verified')}</Chip>
                </div>
                <BankCardOptions id={id} />
            </CardHeader>
            <CardBody className={cn('gap-1 items-center', cardNumbersAlignment === 'start' && 'items-start')}>
                <span className='font-semibold direction-ltr'>{numbersData?.firstRow}</span>
                <span className='text-sm text-foreground-400 direction-ltr'>{numbersData?.secondeRow}</span>
            </CardBody>
        </CustomCard>
    )
}
