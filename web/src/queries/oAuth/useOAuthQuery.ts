import { ApiRequest, endpoints } from "@/utils";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";

export type OAuthProviderT = 'google';

interface ResponseT {
  url: string;
}

const getFn = (provider: OAuthProviderT) => {
  return ApiRequest.get<ResponseT, Error>(endpoints.oAuth(provider));
};

export default function useOAuthQuery(
  provider: OAuthProviderT,
  options?: Omit<UseQueryOptions<ResponseT, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ResponseT, Error>({
    queryKey: ['provider', provider],
    queryFn: () => getFn(provider),
    enabled: false, // prevent auto-fetch
    ...options
  });
}