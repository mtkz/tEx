'use client'
import { useEffect } from 'react'
import Cookies from 'js-cookie'
import { useAuthStore } from '../pages/auth/authStore'

export default function SyncUserIdWithWindow() {
  const {isLoggedIn} = useAuthStore()

  useEffect(() => {
    if (typeof window === 'undefined') return

    if (isLoggedIn) {
      const userUid = Cookies.get('userUid')
      if (userUid) {
        window.userId = userUid
      }
    } else {
      delete window.userId
    }
  }, [isLoggedIn])

  return null
}