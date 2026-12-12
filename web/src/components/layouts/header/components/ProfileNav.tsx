"use client";
import { CustomButton } from "@/components/elements/CustomButton";
import { Avatar, Divider, Tooltip } from "@heroui/react";
import Link from "next/link";
import React from "react";
import { Icon } from "@iconify/react";
import LogOutIcon from "@iconify-icons/solar/logout-outline";
import { useTranslation } from "react-i18next";
import useGetUserInfoQuery from "@/queries/user/useGetUserInfoQuery";
import { useReturnProfileNavList } from "@/components/pages/profile/layout/useReturnProfileNavList";
import { useLogoutHandler } from "@/hooks";

export const ProfileNav = () => {
  const { data: userInfoData } = useGetUserInfoQuery();

  const { t } = useTranslation("common");

  const navList = useReturnProfileNavList();

  const logoutHandler = useLogoutHandler()

  return (
    <Tooltip
      className="flex flex-col items-stretch space-y-6 p-6 !max-w-[350px] min-w-[300px]"
      content={
        <>
          <div className="flex w-full gap-3 [&_buttom]:flex-1 items-center">
            <Avatar isBordered showFallback src={userInfoData?.avatarURL} />
            <div className="flex flex-col">
              <span className="text-base-semibold">
                {userInfoData?.showEmail || userInfoData?.showMobile}
              </span>
              <span className="text-foreground-400 text-sm">
                UID: {userInfoData?.uid}
              </span>
            </div>
          </div>
          {navList.slice(0,4).map((route) => (
            <CustomButton
              variant="light"
              key={route.key}
              className="justify-start p-0 h-6 hover:text-primary"
              size="md"
              as={Link}
              href={route.href}
              startContent={<Icon icon={route.icon} width={20} />}
            >
              {route.label}
            </CustomButton>
          ))}
          <Divider />
          <CustomButton
            onClick={logoutHandler}
            variant="light"
            className="justify-start p-0 h-6 hover:text-danger"
            size="md"
            startContent={<Icon icon={LogOutIcon} width={20} />}
          >
            {t("auth:logout")}
          </CustomButton>
        </>
      }
    >
      <Avatar className="cursor-pointer border" />
    </Tooltip>
  );
};
