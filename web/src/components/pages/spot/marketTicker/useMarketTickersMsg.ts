"use client";
import { useWebSocket } from "@/hooks";
import { Channels, endpoints, SocketMsgResponse } from "@/utils";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export interface MarketTicker {
  [key: string]: {
    c: number; // close price
    o: number; // open price
    q: number; // quote amount
    v: number; // volume
    h: number; // high
    l: number; // low
    m: string; // market name
  };
}

export type RenamedMarketTickerObjT = {
  closePrice: number;
  openPrice: number;
  quoteAmount: number;
  volume: number;
  high: number;
  low: number;
  market: string;
};

export interface RenamedMarketTicker {
  [key: string]: RenamedMarketTickerObjT;
}

export const useMarketTickersMsg = (): RenamedMarketTicker | undefined => {
  const channel = Channels.MarketTicker;
  const [data, setData] = useState<RenamedMarketTicker>();
  const params = useParams();
  const paramsRef = useRef<string | string[]>(undefined);

  const onMessage = useCallback((msg: SocketMsgResponse<MarketTicker>) => {
    if (msg.channel === channel) {
      const renamed = Object.fromEntries(
        Object.entries(msg.data).map(([key, item]) => [
          key,
          {
            closePrice: item.c,
            openPrice: item.o,
            quoteAmount: item.q,
            volume: item.v,
            high: item.h,
            low: item.l,
            market: item.m,
          },
        ])
      );

      setData(renamed);
    }
  }, []);

  const { subscribe } = useWebSocket<SocketMsgResponse<MarketTicker>>();

  useEffect(() => {
    if (params.market !== paramsRef.current || !params.market) {
      paramsRef.current = params.market;
      subscribe(endpoints.wsUrl, channel, onMessage);
    }
  }, [channel]);

  return data;
};
