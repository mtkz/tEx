import React from 'react'
import { useTranslation } from 'react-i18next'

export const ContentTitle = ({text}:{text:string}) => {

    const {t} =  useTranslation('security')

  return (
    <div className='text-xl-medium w-[520px] text-start'>{t(text)}</div>
  )
}
