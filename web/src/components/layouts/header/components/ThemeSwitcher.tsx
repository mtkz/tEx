"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Icon } from '@iconify/react';
import MoonIcon from '@iconify-icons/solar/moon-stars-bold';
import SunIcon from '@iconify-icons/solar/sun-2-bold';
import { CustomButton } from "../../../elements/CustomButton";
import { CustomSwitch } from "@/components/elements/CustomSwitch";

interface ThemeSwitcherProps {
  isSwitch?: boolean
}

export function ThemeSwitcher({ isSwitch }: ThemeSwitcherProps) {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const switchHandler = () => {
    switch (theme) {
      case 'light':
        setTheme('dark')
        break
      case 'dark':
        setTheme('light')
        break
    }
  }

  return (
    <>
      {
        isSwitch
          ?
          <CustomSwitch
            isSelected={theme === 'light'}
            onValueChange={(status) => setTheme(status ? 'light' : 'dark')}
            thumbIcon={<Icon icon={theme === 'light' ? SunIcon : MoonIcon} width={24} />}
          />
          :
          <CustomButton size="fitIcon" isIconOnly variant="light" onPress={switchHandler} className="font-semibold p-0">
            <Icon icon={theme === 'light' ? SunIcon : MoonIcon} width={24} />
          </CustomButton>
      }
    </>
  );
}