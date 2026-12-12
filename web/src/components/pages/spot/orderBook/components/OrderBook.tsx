"use client";
import { getBaseAndQuoteFromPair } from "@/utils";
import classNames from "classnames";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Side } from "./AsksBidsButton";
import LastPrice from "./LastPrice";
import OrderBookRow from "./OrderBookRow";
import OrderDistribution from "./OrderDistribution";
import OrderTooltip from "./OrderTooltip";
import OrderTooltipContent from "./OrderTooltipContent";
import { OrderBookRowT, useOrderBookMsg } from "./useOrderBookMsg";
import { useOrderbookScroll } from "./useOrderbookScroll";
import EmptyRow from "./EmptyRow";

interface Props {
  groupSize?: number;
  side: Side;
  market: string;
  pricePrecision: number;
}
const ROW_HEIGHT = 20;

const OrderBook = ({ side, market, pricePrecision, groupSize }: Props) => {
  market = market.toUpperCase()
  const { base, quote } = getBaseAndQuoteFromPair(market);
  const { data, distribution } = useOrderBookMsg({
    market,
    groupSize,
  });

  const { t } = useTranslation("spot");

  const [hoveredAskIndex, setHoveredAskIndex] = useState<number>();
  const [hoveredBidIndex, setHoveredBidIndex] = useState<number>();
  const [asksRowsNum, setAsksRowsNum] = useState<number>(0);
  const [bidsRowsNum, setBidsRowsNum] = useState<number>(0);
  const asksContainerRef = useRef<HTMLDivElement>(null);
  const bidsContainerRef = useRef<HTMLDivElement>(null);

  useOrderbookScroll({
    asksContainerRef,
    bidsContainerRef,
    side,
    data,
  });

  useEffect(() => {
    function updateRows() {
      if (asksContainerRef.current) {
        setAsksRowsNum(
          Math.floor(asksContainerRef.current.offsetHeight / ROW_HEIGHT)
        );
      }
      if (bidsContainerRef.current) {
        setBidsRowsNum(
          Math.floor(bidsContainerRef.current.offsetHeight / ROW_HEIGHT)
        );
      }
    }
    updateRows();
    window.addEventListener("resize", updateRows);

    return () => window.removeEventListener("resize", updateRows);
  }, [asksContainerRef, bidsContainerRef, side]);

  const headers = [
    `${t("price")} (${quote})`,
    `${t("amount")} (${base})`,
    t("total"),
  ];

  function renderRows(
    dataRows: OrderBookRowT[],
    visibleRows: number,
    side: Side
  ) {
    const placeholders = Math.max(0, visibleRows - dataRows.length);

    return (
      <>
        {side === Side.sell &&
          Array.from({ length: placeholders }).map((_, i) => (
            <EmptyRow side={Side.sell} key={i} />
          ))}
        {dataRows.map((record, index) => (
          <OrderTooltip
            key={index}
            content={<OrderTooltipContent row={record} market={market} />}
          >
            <div
              onMouseOver={() =>
                side === Side.sell
                  ? setHoveredAskIndex(index)
                  : setHoveredBidIndex(index)
              }
              onMouseLeave={() =>
                side === Side.sell
                  ? setHoveredAskIndex(undefined)
                  : setHoveredBidIndex(undefined)
              }
            >
              <OrderBookRow
                isInBox={
                  side === Side.sell
                    ? hoveredAskIndex
                      ? index >= hoveredAskIndex
                      : false
                    : hoveredBidIndex
                      ? index <= hoveredBidIndex
                      : false
                }
                row={record}
                side={side === Side.sell ? Side.sell : Side.buy}
                market={market}
                pricePrecision={pricePrecision}
              />
            </div>
          </OrderTooltip>
        ))}
        {side === Side.buy &&
          Array.from({ length: placeholders }).map((_, i) => (
            <EmptyRow side={Side.buy} key={i} />
          ))}
      </>
    );
  }

  return (
    <>
      <div className="flex-1 min-h-0 ">
        <div className=" flex flex-col gap-2 h-full">
          <div className="grid grid-cols-3 gap-2 flex-shrink-0 px-3">
            {headers.map((title, index) => (
              <span
                className={classNames("text-xs text-foreground-400 w-fit", {
                  "justify-self-end": index !== 0,
                })}
                key={index}
              >
                {title}
              </span>
            ))}
          </div>

          <div
            className={classNames("flex flex-col w-full  ", {
              "h-[98%]": side === Side.both,
              "h-[80%] lg:h-[98%]": side !== Side.both,
            })}
          >
            <div
              ref={asksContainerRef}
              className={classNames(
                "w-full px-3  flex flex-col ",
                {
                  "h-[35%] lg:h-[47%] !overflow-hidden justify-end":
                    side === Side.both,
                },
                {
                  "h-full": side !== Side.both,
                },
                { "block overflow-y-auto table-scrollbar": side !== Side.buy },
                { hidden: side === Side.buy }
              )}
            >
              {renderRows(data?.asks ?? [], asksRowsNum, Side.sell)}
            </div>

            <LastPrice />

            <div
              ref={bidsContainerRef}
              className={classNames(
                "w-full px-3 ",
                { "h-[35%] lg:h-[47%] !overflow-hidden ": side === Side.both },
                {
                  "h-full": side !== Side.both,
                },
                {
                  "block overflow-y-auto table-scrollbar": side !== Side.sell,
                },
                { hidden: side === Side.sell }
              )}
            >
              {renderRows(data?.bids ?? [], bidsRowsNum, Side.buy)}
            </div>
          </div>
        </div>
      </div>
      <div className=" flex-shrink-0 p-3 ">
        <OrderDistribution distribution={distribution} />
      </div>
    </>
  );
};

export default OrderBook;
