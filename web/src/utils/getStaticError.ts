import { getLocaleFromPath } from "@/middleware";
import { queryClient } from "@/queries";
import { i18nConfig } from "i18nConfig";

type ErrorMsgT = {
    en: string;
    fa: string;
};

export const getStaticError = (code: string): string => {
    // 1. Safe access to window for SSR compatibility
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';

    // 2. Extract locale
    const { locale } = getLocaleFromPath(pathname);

    // 3. Determine language with fallback logic
    const currentLang = (locale && i18nConfig.locales.includes(locale))
        ? (locale as keyof ErrorMsgT)
        : (i18nConfig.defaultLocale as keyof ErrorMsgT || 'fa');

    // 4. Retrieve from React Query Cache
    const cachedData = queryClient.getQueryData<Record<string, ErrorMsgT>>(['errorMessage']);

    if (!cachedData) {
        console.warn(`Error cache empty for code: ${code}. Check useGetErrorMsgQuery.`);
        return code;
    }

    // 5. Lookup with specific fallback to the code itself
    const message = cachedData[code]?.[currentLang] || cachedData[0]?.[currentLang];

    return message;
};