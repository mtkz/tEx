interface Props {
  price?: number;
  marketPrice: number | null;
}
const OrderPriceTooltipContent = ({ price, marketPrice }: Props) => {
  if (!marketPrice || !price) {
    return <span />;
  }

  const priceChange = ((price - marketPrice) / marketPrice) * 100;
  
  return (
    <span className="text-xs">
      {priceChange >= 0
        ? `+ ${priceChange.toFixed(2)}`
        : ` ${priceChange.toFixed(2)}`}
      %
    </span>
  );
};

export default OrderPriceTooltipContent;
