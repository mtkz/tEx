'use client'
import { useCallback, useState } from "react";
import { Icon } from '@iconify/react';
import MenuIcon from '@iconify-icons/solar/hamburger-menu-outline'
import LangIcon from '@iconify-icons/solar/global-outline'
import LogOutIcon from "@iconify-icons/solar/logout-outline"
// import CurrencyIcon from '@iconify-icons/solar/dollar-outline'
import ThemeIcon from '@iconify-icons/solar/pallete-2-outline'
import Link from "next/link";
import { GENERAL_NAVS } from "@/constants/headerNavs";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { Avatar, Divider } from "@heroui/react";
import LogoIcon from "@/components/elements/LogoIcon";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";
// import FiatCurrencySwitcher from "./currencySwitcher/FiatCurrencySwitcher";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { useAuthStore } from "@/components/pages/auth/authStore";
import { CustomButton } from "@/components/elements/CustomButton";
import { ROUTES } from "@/utils/routes";
import DownloadIcon from '@iconify-icons/solar/download-outline';
// import ChatIcon from '@iconify-icons/solar/dialog-2-outline';
// import ArrowIcon from '@iconify-icons/solar/alt-arrow-right-outline';
import { DepositNav } from "./transationNav/DepositNav";
import { WithdrawalNav } from "./transationNav/WithdrawalNav";
import { useLogoutHandler } from "@/hooks";

enum SettingKeys {
  Lang,
  Currency,
  Theme
}

export default function SideSheetMenu() {
  const [open, setOpen] = useState(false);

  const pathname = usePathname()

  const { t } = useTranslation('common')

  const token = useAuthStore(state => state.token)

  const logoutHandler = useLogoutHandler()

  const renderUserAction = useCallback(() => {
    if (!token) {
      return (
        <>
          <CustomButton size='md' as={Link} href={ROUTES.signUp} color="primary">
            {t('auth:signUp')}
          </CustomButton>

          <CustomButton size='md' as={Link} href={ROUTES.login} variant="light">
            {t('auth:login')}
          </CustomButton>
        </>
      )
    }
    return (
      <>
        <DepositNav size="md" endContent={undefined} />
        <WithdrawalNav size="md" endContent={undefined} />
        <CustomButton size='md' as={Link} href={ROUTES.dashboardOverview} variant="bordered">
          {t('asset:assetsOverview')}
        </CustomButton>
        <CustomButton size='md' as={Link} href={ROUTES.orderHistory('open-order')} variant="bordered">
          {t('asset:orders')}
        </CustomButton>
        <CustomButton size='md' as={Link} href={ROUTES.walletHistory('deposit')} variant="bordered">
          {t('asset:wallets')}
        </CustomButton>
        <CustomButton
          onPress={logoutHandler}
          variant="bordered"
          color="danger"
          size="md"
          startContent={<Icon icon={LogOutIcon} width={20} />}
        >
          {t("auth:logout")}
        </CustomButton>
      </>
    )
  }, [token])

  const settings = [
    {
      key: SettingKeys.Lang,
      label: t('language'),
      icon: LangIcon,
      content: <LanguageSwitcher />
    },
    // {
    //   key: SettingKeys.Currency,
    //   label: t('currency'),
    //   icon: CurrencyIcon,
    //   content: <FiatCurrencySwitcher />
    // },
    {
      key: SettingKeys.Theme,
      label: t('theme'),
      icon: ThemeIcon,
      content: <ThemeSwitcher isSwitch />
    },
  ]

  return (
    <div className="w-full mb-2 px-8 flex items-center justify-between h-16 bg-desktop-default smDesktop:hidden">
      <Link href={"/"} className="text-3xl-semibold flex items-center" >
        <LogoIcon width={40} />
        {t('brand:brandName')}
      </Link>
      <div className="flex items-center gap-4">
        {token && <Avatar as={Link} href={ROUTES.profile} className='cursor-pointer border' />}
        {/* Hamburger button */}
        <button
          aria-label='Hamburger button'
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center p-2"
        >
          <Icon icon={MenuIcon} width={24} />
        </button>
      </div>

      {/* Overlay */}
      {open && (
        <div
          className="absolute inset-0 z-40 bg-overlay/50"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Side sheet */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-[340px] bg-default p-6 transform transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between">
          <Link href='/'>
            <LogoIcon width={40} />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="-m-2.5 rounded-md p-2.5 text-gray-400"
          >
            <span className="sr-only">Close menu</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="size-6"
            >
              <path
                d="M6 18 18 6M6 6l12 12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {/* Links */}
        <nav className="mt-6 space-y-6">
          {
            GENERAL_NAVS.map((nav) => (
              <Link className={cn("block text-foreground-400", pathname.includes(nav.href) && 'text-foreground font-semibold')} key={nav.href} href={nav.href}>
                {t(nav.label)}
              </Link>
            ))
          }

          <Divider />

          <div className="flex flex-col gap-3">
            {
              settings.map((setting) => (
                <div key={setting.key} className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-foreground-400">
                    <Icon icon={setting.icon} />
                    <span>{setting.label}</span>
                  </div>
                  {setting.content}
                </div>
              ))
            }

            {/* {
              token &&
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-foreground-400">
                  <Icon icon={ChatIcon}/>
                  <span>{t('notif')}</span>
                </div>
                <Icon icon={ArrowIcon} width={24} className='rtl:rotate-180'/>
              </div>
            } */}
          </div>

          <Divider />

          <div className="flex flex-col gap-4">
            {renderUserAction()}
          </div>

          <Divider />

          <CustomButton startContent={<Icon icon={DownloadIcon} width={20} />} size='md' as={Link} href={ROUTES.deposit()} fullWidth variant="bordered">
            {t('download:downloadTooltip.cta2')}
          </CustomButton>
        </nav>
      </div>
    </div>
  );
}