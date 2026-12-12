import { RefObject, useEffect, useRef } from "react";
import { OrderBookData } from "./useOrderBookMsg";
import { Side } from "./AsksBidsButton";

interface Params {
    data?: OrderBookData,
    side: Side,

    asksContainerRef: RefObject<HTMLDivElement | null>,
    bidsContainerRef: RefObject<HTMLDivElement | null>
}

export const useOrderbookScroll = ({ data, side, asksContainerRef, bidsContainerRef }: Params) => {
    const isMounted = useRef<boolean>(false);

    function handleScroll() {
        if (asksContainerRef.current) {
            asksContainerRef.current.scrollTop =
                asksContainerRef.current.scrollHeight;
        }
        if (bidsContainerRef.current) {
            bidsContainerRef.current.scrollTop = 0;
        }
    }

    // scroll on mounting
    useEffect(() => {
        if (data && !isMounted.current) {
            handleScroll();
            isMounted.current = true;
        }
    }, [data]);

    // scroll on side change
    useEffect(() => {
        if (data) {
            handleScroll();
        }
    }, [side]);

    // scroll on resizing
    useEffect(() => {
        if (!asksContainerRef.current) return;

        const observer = new window.ResizeObserver(handleScroll);
        observer.observe(asksContainerRef.current);

        return () => {
            observer.disconnect();
        };
    }, [asksContainerRef.current]);
}