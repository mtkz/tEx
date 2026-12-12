import { useWebSocket } from "@/hooks";
import { Channels, endpoints, SocketMsgResponse } from "@/utils";
import { useEffect, useState } from "react";
import { OrderBook } from "../../orderBook/components/useOrderBookMsg";

interface Params {
  market: string;
}

interface DepthChartData {
  asks: [number, number][];
  bids: [number, number][];
  market: string;
}

export const useDepthChartMsg = ({ market }: Params) => {
  const channel = `${market}@${Channels.orders}`;
  const [data, setData] = useState<DepthChartData>();

  function onMessage(msg: SocketMsgResponse<OrderBook>) {
    if (msg.channel === channel) {
      if (msg.data.market === market)
        setData({
          asks: msg.data.asks.map((ask) => [Number(ask[0]), Number(ask[1])]),
          bids: msg.data.bids.map((bid) => [Number(bid[0]), Number(bid[1])]),
          market,
        });
    }
  }

  const { subscribe } = useWebSocket<SocketMsgResponse<OrderBook>>();

  useEffect(() => {
    subscribe(endpoints.wsUrl, channel, onMessage);
  }, [channel]);

  return data;
};
