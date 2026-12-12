import { useWebSocket } from "@/hooks";
import { Channels, endpoints, SocketMsgResponse } from "@/utils";
import { useMemo, useState } from "react";

interface Params {
  market: string;
  groupSize?: number;
}

export interface OrderBook {
  market: string; // Market name
  asks: Array<[string, string]>; // Array of ask prices and amounts
  bids: Array<[string, string]>; // Array of bid prices and amounts
}

export type OrderBookRowT = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface OrderBookData {
  asks: OrderBookRowT[];
  bids: OrderBookRowT[];
}

export interface OrderBookDistribution {
  buyPortion: number;
  sellPortion: number;
}

import { useEffect, useRef } from "react";

interface Params {
  market: string;
  groupSize?: number;
}

export const useOrderBookMsg = ({ market, groupSize }: Params) => {
  const channel = useMemo(() => `${market.toUpperCase()}@${Channels.orders}`, [market]);
  const [data, setData] = useState<OrderBookData>();
  const [distribution, setDistribution] = useState<OrderBookDistribution>();
  const workerRef = useRef<Worker | null>(null);
 

  useEffect(() => {
    workerRef.current = new Worker(
      new URL(
        "../../../../../../public/workers/orderBookWorker.ts",
        import.meta.url
      ),
      {
        type: "module",
      }
    );

    const handleWorkerMessage = (event: MessageEvent) => {
      const { asks, bids, distribution } = event.data;


      setData({ asks, bids });
      setDistribution(distribution);
    };

    workerRef.current.addEventListener("message", handleWorkerMessage);

    return () => {
      workerRef.current?.terminate();
    };
  }, [channel]);

  const onMessage = (msg: SocketMsgResponse<OrderBook>) => {
    if (msg.channel === channel) {
      workerRef.current?.postMessage({
        data: msg.data,
        groupSize,
      });
    }
  };

  const { subscribe, unsubscribe } =
    useWebSocket<SocketMsgResponse<OrderBook>>();

  useEffect(() => {
    if (groupSize) subscribe(endpoints.wsUrl, channel, onMessage);

    return () => {
      unsubscribe(channel);
    };
  }, [channel, groupSize]);

  return { data, distribution };
};
