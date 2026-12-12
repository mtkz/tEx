'use client'

import { useEffect } from 'react'

export default function AnalyticsUserReady() {
  useEffect(() => {
    if (!window.userId) return

    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({
      event: 'user_ready',
      userId: window.userId,
    })
  }, [window.userId])

  return null
}