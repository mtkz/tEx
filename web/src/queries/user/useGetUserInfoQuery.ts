import { ApiRequest, endpoints } from '@/utils'
import { useQuery } from '@tanstack/react-query'

export interface UserInfoResponseT {
  uid: string
  firstName: string
  lastName: string
  nationalId: string
  birthDate: string
  isVerified: boolean
  email: string
  mobile: string
  showEmail: string
  showMobile: string
  emailEnabled: boolean
  mobileEnabled: boolean
  twoFaEnabled: boolean
  avatar: string
  avatarURL: string
  registerTime: string
}

const getFn = () => ApiRequest.get<UserInfoResponseT, Error>(endpoints.userInfo2)

interface useGetUserInfoQueryProps {
  options?: {enabled?: boolean}
}

export default function useGetUserInfoQuery({ options }: useGetUserInfoQueryProps = {}) {
  return useQuery({
    queryKey: ['userInfoV2'],
    queryFn: getFn,
    enabled: options?.enabled
  })
}
