'use client'
import { useMarketConfigQuery } from "@/queries";
import { useParams } from "next/navigation";

export function useMarketPrecisions() {
    const params = useParams();
    const { data: marketConfig } = useMarketConfigQuery({ market: params.market as string });





    const pricePrecision = marketConfig?.pricePrecision ?? 2;
    const quantityPrecision = marketConfig?.quantityPrecision ?? 4;

    return { pricePrecision, quantityPrecision }
}