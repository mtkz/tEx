'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';

type KeyValue = { key: string; value: string | null | undefined | false | 0 };

export function useAppendToSearchParams(pairs: KeyValue[]) {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (!pairs.length) return;

    const params = new URLSearchParams(searchParams?.toString() || '');

    pairs.forEach(({ key, value }) => {
      if (value) {
        // Set key to value if value is truthy
        params.set(key, String(value));
      } else {
        // Remove key if value is falsy
        params.delete(key);
      }
    });

    const newSearch = params.toString();
    const newUrl = `${window.location.pathname}${newSearch ? `?${newSearch}` : ''}`;

    if (newUrl !== window.location.pathname + window.location.search) {
      router.replace(newUrl, { scroll: false });
    }
  }, [pairs, searchParams, router]);
}