import React from 'react'
import { StepWrapper } from './components/StepWrapper'
import { IdentityVerificationActionSection } from './components/IdentityVerificationActionSection'

export const IdentityVerificationPage = () => {
  return (
    <div className='parentPage'>
      <div className='mdDesktop:w-[850px] mx-auto flex gap-6'>
        <StepWrapper />
        <div className='flex-1'>
          <IdentityVerificationActionSection />
        </div>
      </div>
    </div>
  )
}
