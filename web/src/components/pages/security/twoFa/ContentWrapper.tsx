'use client'
import { useParams, usePathname } from 'next/navigation'
import React, { useCallback, useEffect } from 'react'
import { TWO_FA_STEP, useTwoFaStore } from './useTwoFaStore'
import { DownloadAppStep } from './DownloadAppStep'
import { SecretKeyStep } from './SecretKeyStep'
import { TwoFaForm } from './TwoFaForm'

export const ContentWrapper = () => {
  const { method } = useParams()
  const pathname = usePathname()
  const { step, reset } = useTwoFaStore()

  useEffect(() => {
    // Whenever pathname changes, reset the store
    reset()
  }, [pathname, reset])

  const renderContent = useCallback(() => {
    if (method === 'unbind') return <TwoFaForm isUnbind />

    if (method === 'change' || method === 'link') {
      switch (step) {
        case TWO_FA_STEP.DOWNLOAD:
          return <DownloadAppStep />
        case TWO_FA_STEP.GET_SECRET:
          return <SecretKeyStep />
        case TWO_FA_STEP.VERIFY:
          return method === 'link' ? <TwoFaForm /> : <TwoFaForm requireOld2f />
        default:
          return null
      }
    }

    return null
  }, [method, step])

  return <div>{renderContent()}</div>
}