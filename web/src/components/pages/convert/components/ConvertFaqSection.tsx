'use client'
import { Accordion, AccordionItem } from '@heroui/react'
import React from 'react'
import { useTranslation } from 'react-i18next'

export const ConvertFaqSection = () => {
  const { t } = useTranslation('convert')

  // t(..., { returnObjects: true }) will return the array of FAQ objects
  const stringifyObj = JSON.stringify(t('faqs', { returnObjects: true }))
  const faqs: { question: string; answer: string }[] = JSON.parse(stringifyObj)

  return (
    <div className='w-full'>
        <h2 className='text-2xl-medium'>{t('convertFAQs')}</h2>
        <Accordion>
        {faqs.map((faq, index) => (
            <AccordionItem 
            key={index} 
            aria-label={`Accordion ${index + 1}`} 
            title={faq.question}
            >
            {faq.answer}
            </AccordionItem>
        ))}
        </Accordion>
    </div>
  )
}