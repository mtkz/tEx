// public/workers/orderBookWorker.ts

import { OrderBook } from "@/components/pages/spot/orderBook/components/useOrderBookMsg";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ctx: Worker = self as any;

function safeAdd(a: number, b: number) {
  return Math.round((a + b + Number.EPSILON) * 1e12) / 1e12;
}

function groupOrders(
  orders: Array<[string, string]>,
  isAsk: boolean,
  groupSize?: number
): Array<[string, string]> {
  if (!groupSize || groupSize === 0) return orders;

  const grouped = new Map<string, number>();

  for (const [priceStr, amountStr] of orders) {
    const price = parseFloat(priceStr);
    const amount = parseFloat(amountStr);

    const groupedPriceNum = isAsk
      ? Math.ceil(price / groupSize) * groupSize
      : Math.floor(price / groupSize) * groupSize;

    const groupedPrice = groupedPriceNum.toFixed(
      priceStr.split(".")[1]?.length || 2
    );
    const prevAmount = grouped.get(groupedPrice) || 0;
    grouped.set(groupedPrice, safeAdd(prevAmount, amount));
  }

  return Array.from(grouped.entries()).map(
    ([price, amount]) => [price, amount.toString()] as [string, string]
  );
}

const generateOrderBookArr = (groupedData: [string, string][], maxAmount: number, reverse = false) => {
  let totalSum = 0;
  let baseSum = 0;
  const arr: (string | number)[][] = [];
  const length = groupedData.length;


  const start = reverse ? length - 1 : 0;
  const end = reverse ? -1 : length;
  const increment = reverse ? -1 : 1;

  for (let i = start; i !== end; i += increment) {
    arr[i] = [];

    const amount = +groupedData[i][1];
    const price = +groupedData[i][0];


    arr[i].push(price);
    arr[i].push(amount);
    arr[i].push(price * amount);
    arr[i].push(amount / maxAmount);


    baseSum = safeAdd(baseSum, amount);
    totalSum = safeAdd(totalSum, +arr[i][2]);


    const avgPrice = baseSum !== 0 ? totalSum / baseSum : 0;


    arr[i].push(baseSum);
    arr[i].push(totalSum);
    arr[i].push(parseFloat(avgPrice.toFixed(2)));
  }

  return arr
};



interface Msg {
  data: OrderBook;
  groupSize: number;
}

ctx.onmessage = function (event: MessageEvent<Msg>) {
  const { data, groupSize } = event.data;

  const asksAmounts = data.asks.map((item: [string, string]) => +item[1]);
  const bidsAmounts = data.bids.map((item: [string, string]) => +item[1]);
  const maxAmount = Math.max(...asksAmounts, ...bidsAmounts);
  const totalBuy = bidsAmounts.reduce((acc, curr) => acc + curr, 0);
  const totalSell = asksAmounts.reduce((acc, curr) => acc + curr, 0);

  const groupedAsks = groupOrders(data.asks, true, groupSize);
  const groupedBids = groupOrders(data.bids, false, groupSize);





  const response = {
    distribution: {
      buyPortion: (totalBuy / (totalBuy + totalSell)) * 100,
      sellPortion: (totalSell / (totalBuy + totalSell)) * 100,
    },
    asks: generateOrderBookArr(groupedAsks, maxAmount, true),
    bids: generateOrderBookArr(groupedBids, maxAmount, false),
  };

  ctx.postMessage(response);
};
