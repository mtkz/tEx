'use client'
import { Accordion, AccordionItem } from '@heroui/react'
import React from 'react'
import { useTranslation } from 'react-i18next'
import useGetFooterQuery from '@/queries/public/useGetFooterQuery'

export const HomeFaqSection = () => {

    const {t ,i18n:{language}} = useTranslation('home')

    const { data: FqasData} = useGetFooterQuery()

  return (
    <div className='w-full'>
        <h2 className='text-2xl-medium'>{t('faq')}</h2>
        <Accordion>
        {FqasData.faq_section_home.map((faq, index) => (
            <AccordionItem 
            key={index} 
            aria-label={`Accordion ${index + 1}`} 
            title={language === 'fa' ? faq.question.fa : faq.question.en}
            >
            {language === 'fa' ? faq.answer.fa : faq.answer.en}
            </AccordionItem>
        ))}
        </Accordion>
    </div>
  )
}