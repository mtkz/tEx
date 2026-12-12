"use client";

import { Icon, IconifyIcon } from "@iconify/react/dist/iconify.js";
import classNames from "classnames";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

interface Props {
  href: string;
  icon: IconifyIcon;
  content: ReactNode;
}

const DashboardNavItem = ({ href, icon, content }: Props) => {
  const pathname = usePathname();
  const isSelected = pathname === href;
  return (
    <Link
      href={href}
      className={classNames(
        "px-2 py-4 flex gap-2 items-center rounded-medium smDesktop:w-full",
        {
          "smDesktop:bg-desktop-default dark:smDesktop:bg-default text-primary":
            isSelected,
        }
      )}
    >
      <Icon
        icon={icon}
        width={20}
        height={20}
        className={classNames({
          "text-default-500": !isSelected,
          "text-primary": isSelected,
        })}
      />
      {content}
    </Link>
  );
};

export default DashboardNavItem;
