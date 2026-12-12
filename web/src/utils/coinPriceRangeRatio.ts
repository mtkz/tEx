// This function return position of the current price within the range as a percentage
interface coinPriceRangeRatioProps {
    currentPrice: number
    highPrice: number
    lowPrice: number
}

export default function coinPriceRangeRatio({ currentPrice, highPrice, lowPrice }: coinPriceRangeRatioProps) {
    if (highPrice === lowPrice) return 100
    return ((currentPrice - lowPrice) / (highPrice - lowPrice)) * 100
}
