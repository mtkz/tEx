"use client";

import Cookies from "js-cookie";
import { useAuthStore } from "@/components/pages/auth/authStore";
import { RefreshTokenResponse } from "@/queries";
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import qs from "qs";
import { endpoints } from "./endpoints";
import { ROUTES } from "./routes";
import { getStaticError } from "./getStaticError";

interface BackendErrorResponse {
  message?: string;
  code?: string | number;
}

abstract class Base {
  protected static DEFAULT_API_CONFIG: AxiosRequestConfig = {
    timeout: 30000,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    paramsSerializer: (params: Record<string, unknown>) =>
      qs.stringify(params, { indices: false }),
  };

  protected static instance: AxiosInstance = axios.create(
    this.DEFAULT_API_CONFIG
  );

  static addConfig(configs?: AxiosRequestConfig) {
    return { ...this.DEFAULT_API_CONFIG, ...configs };
  }
}

export default abstract class ApiRequest extends Base {
  // prevent multiple concurrent refreshes
  private static refreshPromise: Promise<string | null> | null = null;

  private static async refreshAccessToken(): Promise<string | null> {
    if (this.refreshPromise) return this.refreshPromise;

    const refreshToken = Cookies.get("refreshToken");
    if (!refreshToken) {
      return null;
    }

    this.refreshPromise = (async () => {
      try {
        const resp = await this.instance.post<RefreshTokenResponse>(endpoints.refreshToken, { refreshToken });
        const data = resp.data;

        if (data.newAccessToken) {
          if (data.accessTokenTtl) {
            const expires = new Date(Date.now() + data.accessTokenTtl);
            Cookies.set("accessToken", data.newAccessToken, { expires });
            Cookies.set("accessTokenExpiresAt", String(expires.getTime()), { expires });
          } else {
            Cookies.set("accessToken", data.newAccessToken);
          }
        }

        if (data.newRefreshToken) {
          if (data.refreshTokenTtl) {
            const expires = new Date(Date.now() + data.refreshTokenTtl);
            Cookies.set("refreshToken", data.newRefreshToken, { expires });
            Cookies.set("refreshTokenExpiresAt", String(expires.getTime()), { expires });
          } else {
            Cookies.set("refreshToken", data.newRefreshToken);
          }
        }

        return data.newAccessToken ?? null;
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;
          if (status === 401) {
            useAuthStore.getState().clearToken();
            if (typeof window !== "undefined") {
              if (window.location.href.includes(ROUTES.user) || window.location.href.includes(ROUTES.dashboard)) {
                window.location.href = ROUTES.login;
              }
            }
          } else {
            // For non-401 errors (e.g. 5xx), do not clear tokens or redirect — allow caller to handle it.
            console.warn("Token refresh failed with status:", status);
          }
        } else {
          console.warn("Token refresh failed:", error);
        }
        return null;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  private static localizeError(error: unknown): void {
    if (!axios.isAxiosError(error)) return;

    const responseData = error.response?.data as BackendErrorResponse | undefined;
    const rawMessage = responseData?.message;

    if (typeof rawMessage === "string" && rawMessage.includes(":")) {
      const errorCode = rawMessage.split(":")[0].trim();
      const translated = getStaticError(errorCode);

      error.message = translated;

      if (responseData) {
        responseData.message = translated;
      }
    }
  }

  private static async send<Response, ErrorData>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<Response> {
    if (this.refreshPromise) {
      await this.refreshPromise;
    }

    const token = Cookies.get("accessToken");

    try {
      const conf = {
        ...this.addConfig(config),
        headers: {
          ...this.DEFAULT_API_CONFIG.headers,
          Authorization: token ?? undefined,
          ...(config && config.headers ? config.headers : {}),
        },
      };

      const response = await ApiRequest.instance.request<Response, AxiosResponse<Response>>({
        ...conf,
        url
      });

      return response.data;
    } catch (error: unknown) {
      //eslint-disable-next-line @typescript-eslint/no-unused-vars
      const _unusedError = error as ErrorData;
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

      // on 401 try refresh once and retry the original request
        if (status === 401) {
          const newToken = await this.refreshAccessToken();

          if (newToken) {
          // rebuild config with new token and retry original request once
            const retryConf = {
              ...this.addConfig(config),
              headers: {
                ...this.DEFAULT_API_CONFIG.headers,
                Authorization: newToken,
                ...(config && config.headers ? config.headers : {}),
              },
            };

            try {
              const retryResp = await ApiRequest.instance.request<Response, AxiosResponse<Response>>({
                ...retryConf,
                url
              });
              return retryResp.data;
            } catch (retryErr: unknown) {
              this.localizeError(retryErr);
              throw retryErr;
            }
          }
        }
      }

      this.localizeError(error);
      throw error;
    }
  }

  static get<Response, ErrorData = BackendErrorResponse>(url: string, config?: AxiosRequestConfig) {
    return this.send<Response, ErrorData>(url, { ...config, method: "get" });
  }

  static post<Response, ErrorData = BackendErrorResponse>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ) {
    return this.send<Response, ErrorData>(url, { ...config, method: "post", data });
  }

  static put<Response, ErrorData = BackendErrorResponse>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ) {
    return this.send<Response, ErrorData>(url, { ...config, method: "put", data });
  }

  static patch<Response, ErrorData = BackendErrorResponse>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ) {
    return this.send<Response, ErrorData>(url, {
      ...config,
      method: "patch",
      data,
    });
  }

  static delete<Response, ErrorData = BackendErrorResponse>(url: string, config?: AxiosRequestConfig) {
    return this.send<Response, ErrorData>(url, { ...config, method: "delete" });
  }
}