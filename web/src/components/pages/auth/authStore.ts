import { create } from 'zustand'
import Cookies from 'js-cookie'
import { toExpiresDate } from '@/utils'

type AuthStore = {
  token: string | null
  setToken: (tokens: Tokens) => void
  clearToken: () => void
  isLoggedIn: boolean
}

interface Tokens {
  refreshToken: string,
  accessToken: string,
  refreshTokenTtl: string,
  accessTokenTtl: string,
  userUid?: string
}

export const useAuthStore = create<AuthStore>((set) => ({
  token: Cookies.get('accessToken') ?? null,
  setToken: (tokens: Tokens) => {
    set({ token: tokens.accessToken, isLoggedIn: true })
    const accessExpires = toExpiresDate(tokens.accessTokenTtl);
    const refreshExpires = toExpiresDate(tokens.refreshTokenTtl);
    const accessExpiresAt = accessExpires
      ? String(accessExpires.getTime())
      : undefined;
    const refreshExpiresAt = refreshExpires
      ? String(refreshExpires.getTime())
      : undefined;

    Cookies.set(
      "accessToken",
      tokens.accessToken,
      accessExpires ? { expires: accessExpires } : undefined
    );
    Cookies.set(
      "refreshToken",
      tokens.refreshToken,
      refreshExpires ? { expires: refreshExpires } : undefined
    );
    if (tokens.userUid) {
      Cookies.set(
        "userUid",
        tokens.userUid,
        refreshExpires ? { expires: refreshExpires } : undefined
      );
    }
    if (accessExpiresAt)
      Cookies.set("accessTokenExpiresAt", accessExpiresAt, {
        expires: accessExpires,
      });
    if (refreshExpiresAt)
      Cookies.set("refreshTokenExpiresAt", refreshExpiresAt, {
        expires: refreshExpires,
      }); set({ token: tokens.accessToken, isLoggedIn: true })
  },
  clearToken: () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    Cookies.remove("accessTokenExpiresAt");
    Cookies.remove("refreshTokenExpiresAt");
    Cookies.remove("userUid");
    set({ token: null, isLoggedIn: false })
  },
  isLoggedIn: !!Cookies.get('accessToken'),
}))
