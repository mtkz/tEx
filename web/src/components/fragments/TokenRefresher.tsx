"use client";

import { useRefreshTokenMutation } from "@/queries";
import { toExpiresDate } from "@/utils";
import Cookies from "js-cookie";
import axios from "axios";
import { useEffect, useRef } from "react";
import { useAuthStore } from "../pages/auth/authStore";

const BUFFER_MS = 30 * 1000; // refresh 30s before expiry

const TokenRefresher = () => {
  const refreshToken = Cookies.get("refreshToken");
  const { mutate } = useRefreshTokenMutation();
  const timeoutRef = useRef<number | null>(null);
  const { clearToken, setToken } = useAuthStore();

  useEffect(() => {
    if (!refreshToken) return;

    const clearExisting = () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    const scheduleRefresh = (expiresAtMs?: number) => {
      clearExisting();

      // compute delay: expire time minus now minus buffer
      const delay =
        typeof expiresAtMs === "number"
          ? Math.max(expiresAtMs - Date.now() - BUFFER_MS, 0)
          : 0;

      if (delay === 0) {
        // immediate refresh
        doMutate();
      } else {
        timeoutRef.current = window.setTimeout(() => {
          timeoutRef.current = null;
          doMutate();
        }, delay);
      }
    };

    const doMutate = () => {
      mutate(refreshToken, {
        onSuccess: (res) => {
          setToken({
            accessToken: res.newAccessToken,
            refreshToken: res.newRefreshToken,
            accessTokenTtl: res.accessTokenTtl,
            refreshTokenTtl: res.refreshTokenTtl,
          });
          const accessExpires = toExpiresDate(res.accessTokenTtl);

          // schedule next refresh based on new access token expiry
          const nextAccessExpiresMs = accessExpires
            ? accessExpires.getTime()
            : undefined;
          scheduleRefresh(nextAccessExpiresMs);
        },
        onError: (err: unknown) => {
          if (axios.isAxiosError(err) && err.response?.status === 401) {
            clearToken();
          } else {
            console.warn("Token refresh failed:", err);
          }
        },
      });
    };

    // initial scheduling based on cookie
    const accessExpiresAtRaw = Cookies.get("accessTokenExpiresAt");
    const accessExpiresAtMs = accessExpiresAtRaw
      ? parseInt(accessExpiresAtRaw, 10)
      : undefined;

    scheduleRefresh(accessExpiresAtMs);

    return () => {
      clearExisting();
    };
    // refreshToken and mutate are stable for our usage
  }, [refreshToken, mutate]);

  return null;
};

export default TokenRefresher;
