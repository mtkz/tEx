import { ApiRequest } from "@/utils";
import { useQuery } from "@tanstack/react-query";

interface UseGetCoinPriceContentQueryProps {
    symbol: string
    lang: string
}

interface RenderedText {
  rendered: string;
}

interface Message {
  id: number;
  date: string;
  slug: string;
  title: RenderedText;
  excerpt: RenderedText;
  content: RenderedText;
  image: string;
  featured_media: number;
}

interface CoinPriceContentQueryResponseT {
  error: boolean;
  number: number;
  message: Message;
}

const getFn = ({lang, symbol}:UseGetCoinPriceContentQueryProps) => ApiRequest.get<CoinPriceContentQueryResponseT, Error>(`/api/coinPriceContent?lang=${lang}&symbol=${symbol}`)

export default function useGetCoinPriceContentQuery({lang, symbol}:UseGetCoinPriceContentQueryProps) {
  return useQuery({
    queryKey: ['coinPriceContent'],
    queryFn: () => getFn({lang, symbol})
  })
}
