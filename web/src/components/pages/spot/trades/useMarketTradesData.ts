import { useWebSocket } from "@/hooks";
import { Side, Trade, useTradesQuery } from "@/queries";
import { Channels, endpoints, SocketMsgResponse } from "@/utils";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSpotStore } from "../spotStore";
import { usePriceStore } from "../priceStore";

interface MarketTradeMsg {
  i: number; // Trade ID
  p: string; // Price
  a: string; // Amount
  q: string; // Quote amount
  t: number; // Time
  s: Side; // Side
  m: string; // Market (e.g., "BTC_USDT")
}

const LIMIT = 100;

export const useMarketTradesData = (market: string) => {
  const [tradesData, setTradesData] = useState<Trade[]>([]);
  const [socketData, setSocketData] = useState<Trade[]>([]);
  const { data } = useTradesQuery({ market, limit: LIMIT });
  const { setLastPrice } = useSpotStore();
  const prevPrice = useRef(null as string | null);
  const isFetched = useRef<boolean>(false);

  const { setInitialPrice } = usePriceStore();

  const channel = useMemo(() => `${market.toUpperCase()}@${Channels.trades}`, [market]);

  function onMessage(msg: SocketMsgResponse<MarketTradeMsg[]>) {
    if (msg.channel === channel) {
      const trades = msg.data.map((trade) => ({
        id: `${trade.i.toString()}-s`,
        price: trade.p,
        amount: trade.a,
        time: trade.t.toString(),
        side: trade.s,
        quoteAmount: trade.q,
        market: trade.m,
      }));
      const lastPrice = trades[0]?.price;
      setLastPrice(prevPrice.current, lastPrice);
      prevPrice.current = lastPrice;
      setSocketData(trades);


    }
  }

  useEffect(() => {

    if (data?.trades && !isFetched.current) {
      isFetched.current = true;
      setTradesData(data.trades);


    }
    setTradesData((prev) => [...socketData, ...prev].slice(0, 100));
  }, [data, socketData]);

  useEffect(() => {
    if (!data || !data?.trades || data.trades.length === 0) return;
    const initialPrice = data.trades[0].price;
    setLastPrice(data.trades[0].price, data.trades[0].price)
    setInitialPrice(+initialPrice);


  }, [data]);

  const { subscribe, unsubscribe } =
    useWebSocket<SocketMsgResponse<MarketTradeMsg[]>>();

  useEffect(() => {
    subscribe(endpoints.wsUrl, channel, onMessage);

    return () => {
      unsubscribe(channel);
    };
  }, [channel]);

  return tradesData;
};
