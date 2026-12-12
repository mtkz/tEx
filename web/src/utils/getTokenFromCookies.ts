'use server'
import { cookies } from 'next/headers'

export async function getTokenFromCookies() {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value ?? null
  return token
}