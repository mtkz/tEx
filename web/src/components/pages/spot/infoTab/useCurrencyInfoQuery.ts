import { ApiRequest, endpoints } from "@/utils"
import { useQuery } from "@tanstack/react-query"

export interface CurrencyInfoT {
    symbol: string,
    name: string,
    releaseDate: string,
    supplyMax: 0,
    marketCap: 0,
    website: string,
    whitePaper: string,
    aboutEn: string,
    aboutFa: string,
    currency: {
        iconUrl: string
    },
    defaultQoute: string
}

interface CurrencyInfoQueryProps {
    currencySymbol: string
    options?: {
        isEnabled?: boolean
    }
}

function getCurrencyInfo({currencySymbol}: CurrencyInfoQueryProps) {
    return ApiRequest.get<CurrencyInfoT, unknown>(endpoints.currencyInfo(currencySymbol), { params: currencySymbol });
}

export const useCurrencyInfoQuery = ({currencySymbol, options}: CurrencyInfoQueryProps) => {
    return useQuery<CurrencyInfoT>({
        queryKey: ['currencyInfo', currencySymbol],
        queryFn: () => getCurrencyInfo({currencySymbol}),
        // staleTime: 1000 * 60, // 1 min
        refetchOnWindowFocus: false,
        enabled: !!currencySymbol && (options?.isEnabled ?? true)
    });
}