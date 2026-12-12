import { formatWithCommas } from "@/utils";
import { useEffect, useRef, useState } from "react";

interface LastTokenPriceProps {
  closePrice: number | undefined;
}

const LastTokenPrice = ({ closePrice }: LastTokenPriceProps) => {
  const [priceDelta, setPriceDelta] = useState<number>(0);
  const prevPriceRef = useRef<number>(closePrice);

  useEffect(() => {
    if (typeof closePrice !== "number") return;

    const prevPrice = prevPriceRef.current ?? closePrice; // fallback to current if undefined
    const delta = closePrice - prevPrice;

    setPriceDelta(delta);
    prevPriceRef.current = closePrice;
  }, [closePrice]);

  function changesColorHandler() {
    if (!priceDelta) return null;

    const isPositive = priceDelta > 0;
    const isNegative = priceDelta < 0;

    if (isPositive) return "text-success";
    if (isNegative) return "text-danger";

    return "";
  }

  return (
    <div className="flex flex-col">
      <span
        className={`${changesColorHandler()} text-xl-semibold flex-shrink-0`}
      >
        {closePrice ? formatWithCommas(closePrice) : "--"}
      </span>
      <span className="text-content4 text-xs flex-shrink-0">
        ${closePrice ? formatWithCommas(closePrice) : "--"}
      </span>
    </div>
  );
};

export default LastTokenPrice;
