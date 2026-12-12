'use client'
import React, { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

interface FormTitleProps {
  title: string,
  icon?: ReactNode,
  endContent?: React.ReactNode
}

const FormTitle = ({ title, icon, endContent }: FormTitleProps) => {

  const { t } = useTranslation()

  return (
    <div className='mb-8 text-2xl-semibold flex items-center justify-between gap-3'>
      <div className='flex items-center gap-3'>
        {icon}
        <span>{t(title)}</span>
      </div>
      {endContent}
    </div>
  )
}

export default FormTitle