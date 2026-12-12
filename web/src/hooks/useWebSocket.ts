import { useCallback } from "react";

type MessageHandler<T> = (message: T) => void;

export let wsRef: WebSocket | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const channelsRef = new Map<string, Set<MessageHandler<any>>>();

let reconnectAttempts = 0;
let reconnectTimer: NodeJS.Timeout | null = null;
let wsUrl: string | null = null;

export function connectWebSocket<T>(url: string) {
  wsUrl = url;
  if (wsRef) return;

  wsRef = new WebSocket(url);

  wsRef.onopen = () => {
    console.log("✅ WebSocket connected");
    reconnectAttempts = 0;

    for (const channel of channelsRef.keys()) {
      wsRef?.send(JSON.stringify({ method: "subscribe", params: [channel] }));
    }
  };

  wsRef.onmessage = (event) => {
    try {
      const msg: T & { channel?: string } = JSON.parse(event.data);

      if (msg.channel && channelsRef.has(msg.channel)) {
        const handlers = channelsRef.get(msg.channel);
        if (handlers && typeof handlers.forEach === "function") {
          handlers.forEach((handler) => handler(msg));
        }
      }
    } catch (err) {
      console.warn("Invalid WebSocket message", err);
    }
  };

  wsRef.onclose = (event) => {
    console.log(`⚠️ WebSocket closed (code: ${event.code})`);
    wsRef = null;

    if (event.code === 1000 || channelsRef.size === 0) {
      console.log("Normal close or no channels, not reconnecting");
      return;
    }

    scheduleReconnect<T>();
  };

  wsRef.onerror = (err) => {
    console.warn("WebSocket error", err);
  };
}

function scheduleReconnect<T>() {
  if (reconnectTimer) return;

  reconnectAttempts++;
  const delay = Math.min(30000, 1000 * Math.pow(2, reconnectAttempts));
  console.log(`🔄 Attempting reconnect in ${delay / 1000}s...`);

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (wsUrl) connectWebSocket<T>(wsUrl);
  }, delay);
}

export function useWebSocket<T>() {
  const subscribe = useCallback(
    (url: string, channel: string, onMessage: MessageHandler<T>) => {
      if (!channelsRef.has(channel)) {
        channelsRef.set(channel, new Set());
      }
      channelsRef.get(channel)!.add(onMessage);

      connectWebSocket<T>(url);

      if (wsRef?.readyState === WebSocket.OPEN) {
        wsRef.send(JSON.stringify({ method: "subscribe", params: [channel] }));
      }
    },
    []
  );

  const unsubscribe = useCallback(
    (channel: string, onMessage?: MessageHandler<T>) => {
      if (channelsRef.has(channel)) {
        if (onMessage) {
          channelsRef.get(channel)!.delete(onMessage);
        }
        if (!onMessage || channelsRef.get(channel)!.size === 0) {
          channelsRef.delete(channel);
          if (wsRef?.readyState === WebSocket.OPEN) {
            wsRef.send(
              JSON.stringify({ method: "unsubscribe", params: [channel] })
            );
          }
        }
      }
    },
    []
  );

  const send = useCallback((data: unknown) => {
    if (wsRef?.readyState === WebSocket.OPEN) {
      wsRef.send(JSON.stringify(data));
    }
  }, []);

  return { subscribe, unsubscribe, send };
}
