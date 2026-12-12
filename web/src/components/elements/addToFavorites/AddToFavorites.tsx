'use client';

import { cn } from '@/lib/utils';
import { Icon } from '@iconify/react';
import solarRateBold from '@iconify-icons/solar/star-bold';
import { useEffect, useMemo, useState } from 'react';
import { useFavoritesStore } from './useFavoriteStore';

interface AddToFavoritesProps {
  favoriteItem: string;
  size?: 'xl' | 'sm';
  variant?: 'bordered' | 'solid';
}

export default function AddToFavorites({
  favoriteItem,
  size = 'sm',
  variant = 'solid',
}: AddToFavoritesProps) {
  const { favorites, toggle, reload } = useFavoritesStore();
  const [isClient, setIsClient] = useState(false);
  const isFavorited = useMemo(() => favorites.includes(favoriteItem), [JSON.stringify(favorites), favoriteItem])

  useEffect(() => {
    setIsClient(true);
    reload(); // make sure Zustand store loads localStorage on first mount
  }, [reload]);

  if (!isClient) return null;

  return (
    <button
      onClick={() => toggle(favoriteItem)}
      className={cn(
        'transition-colors duration-300 flex items-center justify-center',
        variant === 'bordered' && 'border border-divider rounded-small p-1',
        size === 'xl' ? 'w-7 h-7' : 'w-4 h-4'
      )}
      aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
      aria-pressed={isFavorited}
    >
      <Icon
        icon={solarRateBold}
        className={cn(
          'w-full h-full',
          isFavorited ? 'text-yellow-400' : 'text-gray-400'
        )}
      />
    </button>
  );
}