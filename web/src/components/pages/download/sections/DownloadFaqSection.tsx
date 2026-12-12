'use client'
import { DefaultSettingsResponseT } from '@/queries/public/useGetFooterQuery'
import { Accordion, AccordionItem } from '@heroui/react'
import React from 'react'
import { useTranslation } from 'react-i18next'

interface DownloadFaqSectionProps {
   FaqsData: Pick<DefaultSettingsResponseT, 'faq_download_page'>
}

export const DownloadFaqSection: React.FC<DownloadFaqSectionProps> = ({FaqsData}) => {

  const { t, i18n: { language } } = useTranslation('home')

  return (
    <div className='w-full pt-24'>
      <h2 className='text-2xl-medium'>{t('faq')}</h2>
      <Accordion>
        {FaqsData.faq_download_page.map((faq, index) => (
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