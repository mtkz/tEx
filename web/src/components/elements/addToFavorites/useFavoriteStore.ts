import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Store = {
  favorites: string[];
  toggle: (item: string) => void;
  reload: () => void;
  removeMany: (items: string[]) => void;
};

export const useFavoritesStore = create<Store>()(
  persist(
    (set, get) => ({
      favorites: [],
      toggle: (item) => {
        const list = get().favorites;
        let newList;
        if (list.includes(item)) {
          newList = list.filter((i) => i !== item);
        } else {
          newList = [...list, item];
        }
        set({ favorites: newList });
      },
      reload: () => {
        set({ favorites: get().favorites });
      },
      removeMany: (items) => {
        const list = get().favorites;
        const newList = list.filter((i) => !items.includes(i));
        set({ favorites: newList });
      },
    }),
    {
      name: 'favorites', // key in localStorage    
    }
  )
);