'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { i18nConfig } from '../../../../../i18nConfig';
import { CustomButton } from '../../../elements/CustomButton';
import Cookies from 'js-cookie';

const LanguageSwitcher = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { i18n } = useTranslation();

  const currentLocale = i18n.language;
  const [newLocale, setNewLocale] = useState<string>(currentLocale);

  const handleChange = () => {
    const nextLocale = currentLocale === 'en' ? 'fa' : 'en';
    setNewLocale(nextLocale);
  };

  useEffect(() => {
    if (newLocale === currentLocale) return;

    // Set locale cookie for next-i18n-router
    Cookies.set('NEXT_LOCALE', newLocale, {expires: 365})

    // Build new path
    let newPath: string;
    if (currentLocale === i18nConfig.defaultLocale && !i18nConfig.prefixDefault) {
      newPath = `/${newLocale}${pathname}`;
    } else {
      newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
    }

    router.push(newPath);
    router.refresh();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newLocale]);

  return (
    <CustomButton
      variant='light'
      onPress={handleChange}
      className='font-semibold uppercase'
      size='fitIcon'
      isIconOnly
    >
      {currentLocale}
    </CustomButton>
  );
};

export default LanguageSwitcher;