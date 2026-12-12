"use client";
import { useManageLocaleTime } from "@/hooks/useManageLocaleTime";
import { QueryClientProvider } from "@/queries";
import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useRouter } from "next/navigation";

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const timeLocale = useManageLocaleTime()

  return (
    <HeroUIProvider navigate={router.push} locale={timeLocale}>
      <NextThemesProvider
        attribute="class"
        defaultTheme="dark"
        themes={["light", "dark"]}
      >
        <QueryClientProvider>
          <ToastProvider placement="top-center" toastOffset={100} toastProps={{radius: "sm"}}/>
          {children}
        </QueryClientProvider>
      </NextThemesProvider>
    </HeroUIProvider>
  );
}
