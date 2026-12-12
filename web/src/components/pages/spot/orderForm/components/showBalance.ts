import { OrderSide } from "@/queries";
import { formatWithCommas } from "@/utils";
import { BalanceDetails } from "./useBalances";

interface Props {
  side: OrderSide;
  balance: BalanceDetails | null;
}
const showBalance = ({ side, balance }: Props) => {
  if (side === OrderSide.BUY) {
    return {
      avbl: `${balance?.avblQuote != null ? formatWithCommas(balance.avblQuote) : "--"} `,
      max: `${balance?.maxBuy != null ? formatWithCommas(balance.maxBuy) : "--"}`,
    };
  }
  if (side === OrderSide.SELL) {
    return {
      avbl: `${balance?.avblBase != null ? formatWithCommas(balance.avblBase) : "--"}`,
      max: `${balance?.maxSell != null ? formatWithCommas(balance.maxSell) : "--"} `,
    };
  }
};

export default showBalance;
