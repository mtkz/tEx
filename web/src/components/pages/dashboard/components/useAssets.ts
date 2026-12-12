import { useMarketTickersMsg } from "@/components/pages/spot/marketTicker/useMarketTickersMsg";
import { useBalancesQuery } from "@/queries";
import { BalanceT } from "@/queries/spot/balanceQuery";
import { useEffect } from 'react';
import { create } from 'zustand';

export interface ModifiedBalance extends BalanceT {
    value: BalanceT | null;
}

interface AssetStore {
    modifiedBalances: ModifiedBalance[];
    totalValue: number;
    setBalances: (balances: ModifiedBalance[]) => void;
    setTotalValue: (value: number) => void;
    isSmallAssetsHidden: boolean;
    toggleSmallAssetsHidden: () => void;
    searchValue: string;
    setSearchValue: (value: string) => void;
}

const useAssetsStore = create<AssetStore>((set) => ({
    modifiedBalances: [],
    totalValue: 0,
    isSmallAssetsHidden: false,
    searchValue: "",
    setBalances: (balances: ModifiedBalance[]) => set({ modifiedBalances: balances }),
    setTotalValue: (value: number) => set({ totalValue: value }),
    toggleSmallAssetsHidden: () => set((state) => ({ isSmallAssetsHidden: !state.isSmallAssetsHidden })),
    setSearchValue: (value: string) => set({ searchValue: value }),
}));

export const useAssets = () => {
    const { data } = useBalancesQuery();
    const marketTickers = useMarketTickersMsg();
    const { setBalances, setTotalValue, isSmallAssetsHidden, searchValue, setSearchValue } = useAssetsStore();

    useEffect(() => {
        if (data) {
            const balances = data.balances || [];
            const modifiedBalances = balances.map(balance => {
                if (!marketTickers) {
                    return { ...balance, value: null };
                }
                const ticker = marketTickers[`${balance.symbol}_USDT`];

                if (ticker) {
                    return {
                        ...balance,
                        value: {
                            ...balance,
                            available: (+balance.available * ticker.closePrice).toString(),
                            frozen: (+balance.frozen * ticker.closePrice).toString(),
                            total: (+balance.total * ticker.closePrice).toString(),
                        },
                    };
                } else {
                    return { ...balance, value: { ...balance } };
                }
            });


            const filteredBalances = modifiedBalances.filter(balance => {
                const matchesSearchValue = searchValue
                    ? balance.symbol.toLowerCase().includes(searchValue.toLowerCase())
                    : true;

                const meetsValueCriteria = !isSmallAssetsHidden
                    || (balance.value && +balance.value.total > 0.5);

                return matchesSearchValue && meetsValueCriteria;
            });

            const totalValue = modifiedBalances.reduce((sum, balance) => {
                if (balance.value) {
                    return sum + (+balance.value.total || 0);
                }
                return sum;
            }, 0);

            setBalances(filteredBalances);
            setTotalValue(totalValue);
        }
    }, [data, marketTickers, setBalances, setTotalValue, isSmallAssetsHidden, searchValue]);

    return { ...useAssetsStore(), setSearchValue };
};