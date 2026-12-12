'use client';
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getAccessToken } from "../../shared/api/client";

const scheme = window.location.protocol === "https:" ? "wss" : "ws";
const ACCOUNT_WS_URL = (process.env.NEXT_PUBLIC_ACCOUNT_WS_URL as string | undefined) ?? `${scheme}://${window.location.host}/ws/account`;

/**
 * Authenticated private feed. The first frame carries the access token, so the
 * token never appears in a URL. Any event refreshes the affected queries; the
 * server decides what this user may see.
 */
export function useAccountSocket(enabled: boolean): boolean {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!enabled) setConnected(false);
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    let disposed = false;
    let socket: WebSocket | null = null;
    let retry: number | undefined;

    const connect = () => {
      if (disposed) return;
      const token = getAccessToken();
      if (!token) {
        retry = window.setTimeout(connect, 1000);
        return;
      }
      socket = new WebSocket(ACCOUNT_WS_URL);
      socket.onopen = () => socket?.send(JSON.stringify({ type: "auth", token }));
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data as string) as { type?: string };
          if (message.type === "ready") {
            setConnected(true);
            return;
          }
          if (message.type !== "event") return;
          queryClient.invalidateQueries({ queryKey: ["orders"] });
          queryClient.invalidateQueries({ queryKey: ["balances"] });
          queryClient.invalidateQueries({ queryKey: ["ledger"] });
          queryClient.invalidateQueries({ queryKey: ["trades"] });
          queryClient.invalidateQueries({ queryKey: ["book"] });
        } catch {
          // Ignore frames that are not JSON.
        }
      };
      socket.onclose = () => {
        setConnected(false);
        if (!disposed) retry = window.setTimeout(connect, 2000);
      };
      socket.onerror = () => setConnected(false);
    };

    connect();
    return () => {
      disposed = true;
      window.clearTimeout(retry);
      socket?.close();
    };
  }, [enabled, queryClient]);

  return connected;
}
