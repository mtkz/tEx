'use client';
import type { Session } from "./types";

const BASE = (process.env.NEXT_PUBLIC_API_BASE_URL as string | undefined) ?? "";

export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string[]>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

// The access token lives in memory only. The long-lived refresh token is an
// HttpOnly cookie that this code never sees.
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

function request(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  return fetch(`${BASE}${path}`, { ...init, headers, credentials: "include" });
}

let refreshPromise: Promise<Session | null> | null = null;

async function doRefresh(): Promise<Session | null> {
  try {
    const response = await fetch(`${BASE}/api/v1/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      accessToken = null;
      return null;
    }
    const session = (await response.json()) as Session;
    accessToken = session.accessToken;
    return session;
  } catch {
    accessToken = null;
    return null;
  }
}

/** Rotates the refresh cookie once, even when many calls fail together. */
export function refreshSession(): Promise<Session | null> {
  refreshPromise ??= doRefresh().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

async function toError(response: Response): Promise<ApiError> {
  let code = "http_error";
  let message = `Request failed (${response.status})`;
  let fields: Record<string, string[]> | undefined;
  try {
    const body = (await response.json()) as { code?: string; message?: string; fields?: Record<string, string[]> };
    if (body.code) code = body.code;
    if (body.message) message = body.message;
    if (body.fields) fields = body.fields;
  } catch {
    // The body was not JSON.
  }
  return new ApiError(response.status, code, message, fields);
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response = await request(path, init);
  if (response.status === 401) {
    const session = await refreshSession();
    if (session) response = await request(path, init);
    else window.dispatchEvent(new Event("tex:auth-expired"));
  }
  if (!response.ok) throw await toError(response);
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function loginRequest(email: string, password: string): Promise<Session> {
  const session = await apiFetch<Session>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  accessToken = session.accessToken;
  return session;
}

export async function registerRequest(email: string, password: string, confirmPassword: string): Promise<Session> {
  const session = await apiFetch<Session>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, confirmPassword }),
  });
  accessToken = session.accessToken;
  return session;
}

export async function logoutRequest(): Promise<void> {
  try {
    await apiFetch<void>("/api/v1/auth/logout", { method: "POST" });
  } finally {
    accessToken = null;
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}
