import { ApiRequest, endpoints, Error } from "@/utils";
import { useQuery } from "@tanstack/react-query";

export interface MarketConfig {
    id: string,
    name: string,
    base: string,
    qoute: string,
    priceMinimum: number,
    pricePrecision: number,
    quantityMinimum: number,
    quantityPrecision: number,
    slug: string,
    decimalSteps: number[],
    priceMaximum:number;
    quantityMaximum:number; 
    makerFeePercentage: number;
    isNoFee: boolean
}

function getMarketConfig(market: string) {
    return ApiRequest.get<MarketConfig, Error>(endpoints.market(market))
}

export const useMarketConfigQuery = ({ market }: { market: string }) => {
    return useQuery({
        queryKey: ["markets", market],
        queryFn: () => getMarketConfig(market),
        enabled: !!market,
        gcTime: 1000 * 60 * 60,
        staleTime: 60 * 1000
    })
}