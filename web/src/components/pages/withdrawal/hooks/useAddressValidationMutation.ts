import { ApiRequest, endpoints } from '@/utils'
import { useMutation } from '@tanstack/react-query'

interface AddressValidationResponseI {
    valid: boolean
}

interface AddressValidationDataBodyI {
    address: string,
    network: string
}

const postFn = (data: AddressValidationDataBodyI) => ApiRequest.post<AddressValidationResponseI, Error>(endpoints.withdrawAddressValidation, data)

export default function useAddressValidationMutation() {
  return useMutation({
    mutationFn: postFn
  })
}
