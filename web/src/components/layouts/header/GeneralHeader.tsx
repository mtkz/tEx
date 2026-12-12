"use client";
import Link from "next/link";
import React from "react";
import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenuToggle,
  NavbarMenu,
  NavbarMenuItem,
  Link as HeroLink,
  Divider,
} from "@heroui/react";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "./components/ThemeSwitcher";
import LanguageSwitcher from "./components/LanguageSwitcher";
import { ROUTES } from "@/utils/routes";
import { GENERAL_NAVS } from "@/constants/headerNavs";
import { usePathname } from "next/navigation";
import { HeaderSide } from "./HeaderSide";
import SideSheetMenu from "./components/SideSheetMenu";
import { useTranslation } from "react-i18next";
import LogoIcon from "@/components/elements/LogoIcon";

const GeneralHeader = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const pathname = usePathname()

  const { t } = useTranslation('common')

  return (
    // <header className='bg-default py-4 px-4 flex justify-between mb-8'>
    //   <div className='flex gap-6'>
    //     <Link href={'/'} className='text-Headline-3'>AnyTrade</Link>
    //     <Divider orientation='vertical'/>
    //     <HeroLink as={Link} href='/trade/spot/BTC-USDT'>Spot</HeroLink>
    //   </div>
    //     <div className='flex gap-3 items-center'>
    //         <ThemeSwitcher/>
    //         <LanguageSwitcher/>
    //     </div>
    // </header>
    <>
      <Navbar
        onMenuOpenChange={setIsMenuOpen}
        classNames={{
          base: "w-full mb-2 relative bg-desktop-default overflow-hidden max-smDesktop:hidden z-50",
          wrapper: cn("!container-header"),
        }}
      >
        <NavbarContent className="justify-normal">
          <NavbarMenuToggle
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="sm:hidden"
          />
          <NavbarBrand className="w-fit flex-grow-0">
            <Link href={ROUTES.home} className="flex items-center text-3xl-bold rtl:gap-2" >
              <LogoIcon width={40} />
              {t('brand:brandName')}
            </Link>
          </NavbarBrand>
          <Divider orientation="vertical" className="h-1/2 hidden lg:block" />
          {
            GENERAL_NAVS.map((nav) => (
              <NavbarItem key={nav.label} className="hidden md:block text-foreground-400 data-[active=true]:!text-foreground" isActive={nav.href.includes(pathname)}>
                <Link href={nav.href}>
                  {t(nav.label)}
                </Link>
              </NavbarItem>
            ))
          }
        </NavbarContent>

        <HeaderSide />

        <NavbarMenu className="w-1/2 [&:var(--navbar-height)]" >
          <NavbarMenuItem>
            <HeroLink
              className="w-full"
              href={ROUTES.spotTrade("BTC_USDT")}
              size="lg"
            >
              Spot
            </HeroLink>
          </NavbarMenuItem>
          <NavbarMenuItem>
            <LanguageSwitcher />
          </NavbarMenuItem>
          <NavbarMenuItem>
            <ThemeSwitcher />
          </NavbarMenuItem>
        </NavbarMenu>
      </Navbar>
      <SideSheetMenu />
    </>
  );
};

export default GeneralHeader;
