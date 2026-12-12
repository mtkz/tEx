import { connectWebSocket, wsRef, channelsRef } from "@/hooks";
import { endpoints, getSecondsFromResolution } from "@/utils";

let reconnectTimer = null;
let reconnectAttempts = 0;
let channel;

function subscribeToChannel(market, resolution, onResetCacheNeededCallback) {
  channel = `${market}@kline_${resolution}`;
  connectWebSocket(endpoints.wsUrl);

  function scheduleReconnect() {
    if (reconnectTimer) return;

    reconnectAttempts++;
    const delay = Math.min(30000, 1000 * Math.pow(2, reconnectAttempts));

    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      subscribeToChannel(market, resolution);
    }, delay);
  }

  if (wsRef?.readyState === WebSocket.OPEN) {
    wsRef.send(JSON.stringify({ method: "subscribe", params: [channel] }));
  }
  wsRef.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);

    if (message.status !== "success" || message.message !== "ok") {
      return;
    }

    let klineData;
    if (message.channel === channel) {
      klineData = message.data;
    }

    if (!klineData) {
      return;
    }

    const {
      t: timestamp,
      o: openPrice,
      h: maxPrice,
      l: minPrice,
      c: lastPrice,
      v: periodVolume,
    } = klineData;

    const tradeTime = parseInt(timestamp);

    const subscriptionItem = channelsRef.get(channel);

    if (subscriptionItem === undefined) {
      return;
    }

    const lastDailyBar = subscriptionItem.lastDailyBar;

    let bar;
    if (tradeTime * 1000 > lastDailyBar.time) {
      bar = {
        time: tradeTime * 1000,
        open: openPrice,
        high: maxPrice,
        low: minPrice,
        close: lastPrice,
        volume: periodVolume,
      };
    } else {
      bar = {
        ...lastDailyBar,
        high: Math.max(lastDailyBar.high, maxPrice),
        low: Math.min(lastDailyBar.low, minPrice),
        close: lastPrice,
        volume: periodVolume,
      };
    }
    subscriptionItem.lastDailyBar = bar;

    subscriptionItem.handlers.forEach((handler) => handler.callback(bar));
  });

  wsRef.addEventListener("close", (event) => {
    console.log(`⚠️ WebSocket closed streaming (code: ${event.code})`);

    if (event.code === 1000) {
      console.log("Normal close or no channels, not reconnecting");
      return;
    }

    reconnectAttempts = 0;
    scheduleReconnect();
    if (typeof onResetCacheNeededCallback === "function") {
      onResetCacheNeededCallback();
    }
  });
}

export function subscribeOnStream(
  symbolInfo,
  resolution,
  onRealtimeCallback,
  subscriberUID,
  onResetCacheNeededCallback,
  lastDailyBar
) {
  const market = symbolInfo.ticker;
  const resolutionInSec = getSecondsFromResolution(resolution);
  subscribeToChannel(market, resolutionInSec, onResetCacheNeededCallback);
  channel = `${market}@kline_${resolutionInSec}`;

  const handler = {
    id: subscriberUID,
    callback: onRealtimeCallback,
  };
  let subscriptionItem = channelsRef.get(channel);
  if (subscriptionItem) {
    subscriptionItem.handlers.push(handler);
    return;
  }

  subscriptionItem = {
    subscriberUID,
    resolution,
    lastDailyBar,
    handlers: [handler],
  };

  channelsRef.set(channel, subscriptionItem);
}

export function unsubscribeFromStream() {
  const subRequest = {
    method: "unsubscribe",
    params: [channel],
  };
  if (wsRef) wsRef.send(JSON.stringify(subRequest));
}
