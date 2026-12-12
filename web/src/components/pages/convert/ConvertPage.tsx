import React from 'react'
import { ConvertActionSection } from './components/ConvertActionSection'
import { PageTitle } from '@/components/layouts/PageTitle'
import { ConvertFaqSection } from './components/ConvertFaqSection'
import { FooterWrapper } from '@/components/layouts/footer/FooterWrapper'

export const ConvertPage = () => {
  return (
    <>
      <main className='container-convert flex flex-col gap-16 items-center'>
        <div className='flex flex-col items-center w-[528px] pt-12'>
          <PageTitle title='common:convert' isOnlyTitle/>
          <ConvertActionSection />
        </div>
        <ConvertFaqSection/>
      </main>
      <FooterWrapper />
    </>
  )
}
