'use client'
import React from 'react'
import { CustomButton } from '@/components/elements/CustomButton'
import { Icon } from '@iconify/react';
import ArrowRightIcon from '@iconify-icons/solar/alt-arrow-right-outline'
import { Accordion, AccordionItem } from '@heroui/react'
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'next/navigation';
import { TipBox } from '../../deposit/component/TipBox';
import { cn } from '@/lib/utils';

export const WithdrawTipSection = () => {

    const { t } = useTranslation('withdraw')

    const searchParams = useSearchParams()

    const tips = [
        {
            key: 1,
            text: t(`tips.${searchParams.get('transfer-type')}.tip-1`)
        },
        {
            key: 2,
            text: t(`tips.${searchParams.get('transfer-type')}.tip-2`)
        },
        {
            key: 3,
            text: t(`tips.${searchParams.get('transfer-type')}.tip-3`)
        }
    ]

    const FAQs = [
        {
            key: 1,
            question: t('withdrawFaq.aq-1.question'),
            answer: t('withdrawFaq.aq-1.answer'),
            link: '#'
        },
        {
            key: 2,
            question: t('withdrawFaq.aq-2.question'),
            answer: t('withdrawFaq.aq-2.answer'),
            link: '#'
        },
        {
            key: 3,
            question: t('withdrawFaq.aq-3.question'),
            answer: t('withdrawFaq.aq-3.answer'),
            link: '#'
        }
    ]

    return (
        <div className='flex flex-col gap-6 basis-full mdDesktop:basis-[453px]'>
            <TipBox title={t('common:tips')}>
                <ul className='list-disc ltr:pl-5 rtl:pr-5 flex flex-col gap-6'>
                    {
                        tips.map((tip) => (
                            <li key={tip.key} className={cn(searchParams.get('transfer-type') === 'internal' && (tip.key === 2 || tip.key === 3) && 'hidden')}>{tip.text}</li>
                        ))
                    }
                </ul>
            </TipBox>
            <TipBox title={t('common:faq', { type: t('common:withdraw') })} headerSlot={<CustomButton color='primary' variant='light' size='fitIcon' className='text-sm hidden' endContent={<Icon icon={ArrowRightIcon} width={16} />}>View more</CustomButton>}>
                <Accordion>
                    {
                        FAQs.map((item) => (
                            <AccordionItem key={item.key} aria-label={item.question} title={item.question}>
                                {item.answer}
                            </AccordionItem>
                        ))
                    }
                </Accordion>
            </TipBox>
        </div>
    )
}
