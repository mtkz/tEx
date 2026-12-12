import initTranslations from "@/app/i18n";
import LogoIcon from "@/components/elements/LogoIcon";
import AuthHeader from "@/components/layouts/AuthHeader";
import Image from "next/image";
import { dashboardSnapShotEn, dashboardSnapShotFa } from "public/assets/images";
import React from "react";

export default async function AuthPagesLayout({
    children,
    params
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>
}) {
    const { locale } = await params;
    const { t, i18n:{language} } = await initTranslations(locale, ['auth']);

    return (
        <>
            <AuthHeader />
            <main className="authLayout overflow-hidden min-h-[600px] h-svh bg-[url('/assets/images/auth/wavePattern.png')] bg-fixed bg-no-repeat bg-contain">
                <div className="auth-container h-full">
                    <div className="smDesktop:flex block justify-center items-stretch h-full">
                        <div className="mdDesktop:flex-1 smDesktop:w-1/2 smDesktop:block hidden">
                            <div className="space-y-14 p-12 pb-8 text-primary-foreground">
                                <LogoIcon fill="#ffffff" width={128}/>
                                <div className="space-y-6">
                                    <h2 className="text-5xl-black w-[21ch]">{t(`pageTitle`)}</h2>
                                    <p className="text-2xl">{t('pageSubtitle')}</p>
                                </div>
                            </div>
                            <div className="relative h-full w-fit overflow-hidden rounded-large ltr:left-1/2 rtl:-left-1/4 -translate-x-1/4">
                                <Image
                                    quality={100}
                                    src={language === 'fa' ? dashboardSnapShotFa : dashboardSnapShotEn}
                                    alt="dashboard snap shot"
                                    width={950}
                                    height={712}
                                    className="object-cover"
                                    priority
                                />
                            </div>
                        </div>
                        <div className="smDesktop:relative mdDesktop:flex-1 mdDesktop:max-w-[608px] smDesktop:w-1/2 bg-white dark:bg-background smDesktop:px-16 px-32 smDesktop:pt-44 pt-10 z-10 h-full">
                            <div className="smDesktop:hidden mb-16 w-full flex justify-end">
                                <LogoIcon className="[&_*]:fill-default-foreground h-[73px]" width={92}/>
                            </div>
                            {children}
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}