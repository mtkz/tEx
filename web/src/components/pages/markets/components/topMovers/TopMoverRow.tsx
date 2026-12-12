import { useMarketConfigQuery } from "@/queries";
import {
  formatWithCommas,
  getBaseAndQuoteFromPair,
  truncateToPrecision,
} from "@/utils";
import Image from "next/image";
import { ModifiedTicker } from "../../hooks/useFilterMarkets";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/utils/routes";
import { ChangePriceChip } from "@/components/elements/ChangePriceChip";

interface Props {
  marketTicker: ModifiedTicker;
}
const TopMoverRow = ({ marketTicker }: Props) => {
  const router = useRouter();
  const { data: config } = useMarketConfigQuery({
    market: marketTicker.market,
  });
  const { pricePrecision } = config || {};
  const change =
    ((+marketTicker.close - +marketTicker.open) / +marketTicker.open) * 100;
  const { base } = getBaseAndQuoteFromPair(marketTicker.market);

  function handleNavToTrade() {
    router.push(ROUTES.spotTrade(marketTicker.market));
  }

  return (
    <div className="w-full grid grid-cols-3 p-1 [&>*]:col-span-1 items-center">
      <div
        className="text-sm font-semibold flex items-center gap-1 justify-start"
        onClick={handleNavToTrade}
        role="button"
      >
        <Image
          src={marketTicker.iconUrl}
          width={24}
          height={24}
          className="rounded-full"
          alt={marketTicker.market}
        />
        {base}
      </div>
      <div className="text-sm text-content4-foreground text-end">
        {formatWithCommas(
          truncateToPrecision(+marketTicker.close, pricePrecision ?? 0)
        )}
      </div>
      <div className="text-end">
        <ChangePriceChip
          priceProps={{ preCalculatedChange: change }}
          chipProps={{
            classNames: {
              content: 'p-0'
            },
            variant: 'light'
          }}
        />
      </div>
    </div>
  );
};

export default TopMoverRow;
