export const i18nConfig = {
  // list of supported languages
  locales: ["fa", "en"],
  defaultLocale: process.env.NEXT_PUBLIC_DEFAULT_LOCALE || 'fa',
  prefixDefault: false,
};

export const i18nNamespaces = [
  "common",
  "spot",
  "table",
  "auth",
  "markets",
  "profile",
  "security",
  "download",
  "asset",
  "dashboard",
  "deposit",
  "withdraw",
  "convert",
  "user",
  "footer",
  "brand",
  "home",
  "coin-price",
  "head",
  "mobile-user",
  "enums"
];