'use client';

import { useEffect, useState } from 'react';
import { useFiatCurrencyStore } from './useFiatCurrencyStore';
import { CustomButton } from '@/components/elements/CustomButton';

export default function FiatCurrencySwitcher(){
  const { fiatCurrency, toggle, reload } = useFiatCurrencyStore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    reload(); // make sure Zustand store loads localStorage on first mount
  }, [reload]);

  if (!isClient) return null;

  return (
    <CustomButton
      isIconOnly
      variant='light'
      size='fitIcon'
      onClick={() => toggle(fiatCurrency)}
      aria-label='currency switcher'
      className='font-semibold'
    >
      {fiatCurrency}
    </CustomButton>
  );
}