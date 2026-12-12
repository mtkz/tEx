import { i18nRouter } from "next-i18n-router";
import { NextRequest, NextResponse } from "next/server";
import { i18nConfig } from "../i18nConfig";
import { getTokenFromCookies } from "./utils/getTokenFromCookies";
import { ROUTES } from "./utils/routes";

export const getLocaleFromPath = (pathname: string) => {
  const localeFromPathRegex = new RegExp(
    `^/(${i18nConfig.locales.join("|")})?`
  );
  const localeFromPath = pathname.match(localeFromPathRegex)?.[1];
  return {
    locale: localeFromPath,
    path: localeFromPath ? `/${localeFromPath}` : "",
  };
};

export const checkCurrentRoute = (pathname: string, locale?: string) => {
  const checkPathnameRegex = (pattern: string | RegExp) => {
    const rootRegex = new RegExp(pattern);
    return Boolean(pathname.match(rootRegex));
  };

  return {
    // I made changed root regex from `^/(${locale})?$` to `^/(${locale})?.*$`
    root: checkPathnameRegex(`^/(${locale})?/?$`),
    generalRoot: checkPathnameRegex(`^/(${locale})?.*$`),
    login: checkPathnameRegex(`^(/${locale})?${ROUTES.login}.*`),
    signUp: checkPathnameRegex(`^(/${locale})?${ROUTES.signUp}.*`),
    dashboard: checkPathnameRegex(`^(/${locale})?${ROUTES.dashboard}.*`),
    user: checkPathnameRegex(`^(/${locale})?${ROUTES.user}.*`),
  };
};

export async function middleware(request: NextRequest) {
  const { nextUrl } = request;
  const originalPath = nextUrl.pathname;

  // 1. Handle Lowercase Redirect First
  const lowercasedPath = originalPath.toLowerCase();
  if (originalPath !== lowercasedPath) {
    const url = nextUrl.clone();
    url.pathname = lowercasedPath;
    return NextResponse.redirect(url);
  }

  // 2. Perform Auth Logic BEFORE i18nRouter
  const locale = getLocaleFromPath(originalPath);
  const {
    login: isOnLogin,
    signUp: isOnSignUp,
    dashboard: isOnDashboard,
    user: isOnUser,
  } = checkCurrentRoute(originalPath, locale.locale);

  const isLoggedIn = await getTokenFromCookies();

  // Redirect unauthorized users to login
  if ((isOnDashboard || isOnUser) && !isLoggedIn) {
    const loginUrl = new URL(`${locale.path}${ROUTES.login}`, request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect logged-in users away from auth pages
  if ((isOnSignUp || isOnLogin) && isLoggedIn) {
    const dashUrl = new URL(`${locale.path}${ROUTES.dashboardOverview}`, request.url);
    return NextResponse.redirect(dashUrl);
  }

  // 3. Finally, handle i18n routing if auth checks pass
  return i18nRouter(request, i18nConfig);
}

export const config = {
  matcher: "/((?!api|static|.*\\..*|_next).*)",
};
