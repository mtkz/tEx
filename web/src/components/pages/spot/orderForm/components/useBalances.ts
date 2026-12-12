import { MarketConfig, useBalancesQuery } from "@/queries";
import { getBaseAndQuoteFromPair, truncateToPrecision } from "@/utils";
import { useMemo } from "react";


export interface BalanceDetails {
    avblBase: string | null;
    avblQuote: string | null;
    maxBuy: string | null;
    maxSell: string | null;
}



export const useBalances = (market: string, price?: number, marketConfig?: MarketConfig): BalanceDetails | null => {
    market = market.toUpperCase()
    const symbols = market.split("_").join(",");
    const { data } = useBalancesQuery({symbols});
    const { base, quote } = getBaseAndQuoteFromPair(market);


    const balances = data?.balances;


    const values = useMemo(() => {
        const values: BalanceDetails = {
            avblBase: null,
            avblQuote: null,
            maxBuy: null,
            maxSell: null,
        };
        if (!balances || !marketConfig) {
            return null;
        }

        balances.forEach((balance) => {
            if (balance.symbol === quote) {
                const avblQuote = +balance.available;
                if (typeof marketConfig.pricePrecision === "number") {
                    values.avblQuote = truncateToPrecision(avblQuote, marketConfig.pricePrecision).toString()
                }


                if (price) {
                    const maxBuy = avblQuote / +price;
                    if (typeof marketConfig.quantityPrecision === "number") {
                        values.maxBuy = truncateToPrecision(maxBuy, marketConfig.quantityPrecision).toString()
                    }

                }
            }

            if (balance.symbol === base) {
                const avblBase = +balance.available;
                if (typeof marketConfig.quantityPrecision === "number") {
                    values.avblBase = truncateToPrecision(avblBase, marketConfig.quantityPrecision).toString()
                }


                if (price) {
                    const maxSell = avblBase * +price;
                    if (typeof marketConfig.pricePrecision === "number") {
                        values.maxSell = truncateToPrecision(maxSell, marketConfig.pricePrecision).toString()
                    }

                }
            }
        });

        return values;
    }, [balances, price, marketConfig, base, quote]);

    return values;
};

