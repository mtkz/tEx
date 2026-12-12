'use client'
import { Accordion, AccordionItem, Input } from '@heroui/react'
import React from 'react'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

export const ReferralInput = () => {

    const { t } = useTranslation('auth')

    const {
        register,
        formState: { errors },
    } = useFormContext();


    return (
        <div className='[&>div]:p-0'>
            <Accordion
                itemClasses={{
                    trigger: "p-0 justify-normal",
                    titleWrapper: "flex-none",
                    indicator: "text-default-foreground -rotate-90 data-[open=true]:rotate-90"
                }}
            >
                <AccordionItem
                    key="1"
                    aria-label="Referral Code"
                    title={
                        <div className='flex gap-2'>
                            <span>{t('referralCode')}</span>
                            <span>({t('common:optional')})</span>
                        </div>
                    }
                >
                    <Input
                        {...register('referralCode')}
                        type="text"
                        placeholder={t('referralPlaceholder')}
                        labelPlacement="outside"
                        variant="bordered"
                        radius="sm"
                        size="lg"
                        isInvalid={!!errors.referralCode}
                        errorMessage={t(`${errors.referralCode?.message?.toString()}`)}
                    />
                </AccordionItem>
            </Accordion>
        </div>
    )
}
