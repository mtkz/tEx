import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type FiatCurrencyT = 'USD' | 'IRR'

type Store = {
  fiatCurrency: FiatCurrencyT
  toggle: (item: string) => void;
  reload: () => void;
};

export const useFiatCurrencyStore = create<Store>()(
  persist(
    (set, get) => ({
      fiatCurrency: 'USD',
      toggle: () => {
        const selectedCurrency = get().fiatCurrency;
        let newCurrency:FiatCurrencyT;
        if (selectedCurrency.includes('USD')) {
          newCurrency = 'IRR';
        } else {
          newCurrency = 'USD';
        }
        set({ fiatCurrency: newCurrency });
      },
      reload: () => {
        set({ fiatCurrency: get().fiatCurrency });
      }
    }),
    {
      name: 'fiatCurrency', // key in localStorage    
    }
  )
);