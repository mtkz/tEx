import { ApiRequest, endpoints } from "@/utils";
import { Tag } from "./spotTagsQuery";
import { useQuery } from "@tanstack/react-query";

export interface Ticker {
    market: string;
    close: string;
    open: string;
    high: string;
    low: string;
    volume: string;
    quoteVolume: string;
    iconUrl: string;
    tags: Tag[],
    baseName: string,
    baseSymbol: string
}

export interface TickersResponse {
    tickers: Record<string, Ticker>;
}

function getMarketTickers() {
    return ApiRequest.get<TickersResponse, Error>(endpoints.marketTickers);
}

export const useMarketTickersQuery = () => {
    return useQuery({
        queryKey: ["marketTickers"],
        queryFn: getMarketTickers,
        refetchOnMount: false,

    })
}