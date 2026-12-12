'use client'
import React from 'react'
import { TipBox } from './TipBox'
import { CustomButton } from '@/components/elements/CustomButton'
import { Icon } from '@iconify/react';
import ArrowRightIcon from '@iconify-icons/solar/alt-arrow-right-outline'
import { Accordion, AccordionItem } from '@heroui/react'
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'next/navigation';

export const DepositTipSection = () => {

    const { t } = useTranslation('deposit')

    const searchParams = useSearchParams()

    const crypto = searchParams.get('currency') || 'BTC'

    const tips = [
        {
            key: 1,
            text: t('tips.tip-1')
        },
        {
            key: 2,
            text: t('tips.tip-2', { crypto })
        },
        {
            key: 3,
            text: t('tips.tip-3')
        }
    ]

    const FAQs = [
        {
            key: 1,
            question: t('depositFaq.aq-1.question'),
            answer: t('depositFaq.aq-1.answer'),
            link: '#'
        },
        {
            key: 2,
            question: t('depositFaq.aq-2.question'),
            answer: t('depositFaq.aq-2.answer'),
            link: '#'
        },
        {
            key: 3,
            question: t('depositFaq.aq-3.question'),
            answer: t('depositFaq.aq-3.answer'),
            link: '#'
        },
        {
            key: 4,
            question: t('depositFaq.aq-4.question'),
            answer: t('depositFaq.aq-4.answer'),
            link: '#'
        }
    ]

    return (
        <div className='flex flex-col gap-6 basis-full mdDesktop:basis-[453px]'>
            <TipBox title={t('common:tips')}>
                <ul className='list-disc ltr:pl-5 rtl:pr-5 flex flex-col gap-6'>
                    {
                        tips.map((tip) => (
                            <li key={tip.key}>{tip.text}</li>
                        ))
                    }
                </ul>
            </TipBox>
            <TipBox title={t('common:faq', { type: t('common:deposit') })} headerSlot={<CustomButton color='primary' variant='light' size='fitIcon' className='text-sm hidden' endContent={<Icon icon={ArrowRightIcon} width={16} />}>View more</CustomButton>}>
                {/* <div className='flex flex-col gap-3'> */}
                <Accordion>
                    {
                        FAQs.map((item) => (
                            <AccordionItem key={item.key} aria-label={item.question} title={item.question}>
                                {item.answer}
                            </AccordionItem>
                        ))
                    }
                </Accordion>
                {/* </div> */}
            </TipBox>
        </div>
    )
}
